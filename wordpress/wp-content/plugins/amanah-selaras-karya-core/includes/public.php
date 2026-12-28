<?php
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Query published properties with the same filters/sorting as the public REST endpoint.
 *
 * @return array{items: array, total: int, totalPages: int, page: int, facets: array}
 */
function ask_public_query_properties(array $params): array {
    $page = max(1, (int) ($params['page'] ?? 1));
    $per_page = min(48, max(1, (int) ($params['per_page'] ?? 12)));

    $meta_query = ['relation' => 'AND'];
    $tujuan = sanitize_text_field((string) ($params['tujuan'] ?? ''));
    if (in_array($tujuan, ['jual', 'sewa'], true)) {
        $meta_query[] = ['key' => '_ask_tujuan', 'value' => $tujuan];
    }
    $tipe = sanitize_text_field((string) ($params['tipe'] ?? ''));
    if ($tipe !== '') {
        $meta_query[] = ['key' => '_ask_tipe', 'value' => $tipe];
    }
    $lokasi = sanitize_text_field((string) ($params['lokasi'] ?? ''));
    if ($lokasi !== '') {
        $meta_query[] = ['key' => '_ask_lokasi', 'value' => $lokasi, 'compare' => 'LIKE'];
    }
    $numeric_filters = [
        'min_harga' => ['_ask_harga', '>='],
        'max_harga' => ['_ask_harga', '<='],
        'min_lt' => ['_ask_luas_tanah', '>='],
        'min_lb' => ['_ask_luas_bangunan', '>='],
        'min_kt' => ['_ask_kamar_tidur', '>='],
    ];
    foreach ($numeric_filters as $param => [$key, $compare]) {
        $value = absint($params[$param] ?? 0);
        if ($value > 0) {
            $meta_query[] = ['key' => $key, 'value' => $value, 'type' => 'NUMERIC', 'compare' => $compare];
        }
    }
    if (in_array((string) ($params['unggulan'] ?? ''), ['1', 'true'], true)) {
        $meta_query[] = ['key' => '_ask_unggulan', 'value' => '1'];
    }

    $args = [
        'post_type' => 'properti',
        'post_status' => 'publish',
        'posts_per_page' => $per_page,
        'paged' => $page,
        'meta_query' => $meta_query,
    ];
    $search = sanitize_text_field((string) ($params['search'] ?? ''));
    if ($search !== '') {
        $args['s'] = $search;
    }

    $sort = sanitize_text_field((string) ($params['sort'] ?? ''));
    if ($sort === 'harga_asc' || $sort === 'harga_desc') {
        // Include properties without a price instead of dropping them.
        $meta_query[] = [
            'relation' => 'OR',
            'ask_harga_sort' => [
                'key' => '_ask_harga',
                'type' => 'NUMERIC',
                'compare' => 'EXISTS',
            ],
            'ask_harga_missing' => [
                'key' => '_ask_harga',
                'compare' => 'NOT EXISTS',
            ],
        ];
        $args['meta_query'] = $meta_query;
        $args['orderby'] = [
            'ask_harga_sort' => $sort === 'harga_asc' ? 'ASC' : 'DESC',
            'date' => 'DESC',
        ];
    } else {
        $args['orderby'] = 'date';
        $args['order'] = 'DESC';
    }

    $query = new WP_Query($args);
    $items = array_map('ask_format_property', $query->posts);

    return [
        'items' => $items,
        'total' => (int) $query->found_posts,
        'totalPages' => (int) $query->max_num_pages,
        'page' => $page,
        'facets' => ask_public_get_facets(),
    ];
}

function ask_public_get_facets(): array {
    $facets = get_transient('ask_property_facets_v1');
    if (is_array($facets)) {
        return $facets;
    }
    $ids = get_posts([
        'post_type' => 'properti',
        'post_status' => 'publish',
        'posts_per_page' => -1,
        'fields' => 'ids',
    ]);
    if (!empty($ids)) {
        update_meta_cache('post', $ids);
    }
    $locations = [];
    $types = [];
    $has_lt = false;
    $has_lb = false;
    $has_kt = false;
    foreach ($ids as $pid) {
        $loc = trim((string) get_post_meta($pid, '_ask_lokasi', true));
        if ($loc !== '') {
            $locations[$loc] = true;
        }
        $tp = trim((string) get_post_meta($pid, '_ask_tipe', true));
        if ($tp !== '') {
            $types[$tp] = true;
        }
        if ((int) get_post_meta($pid, '_ask_luas_tanah', true) > 0) {
            $has_lt = true;
        }
        if ((int) get_post_meta($pid, '_ask_luas_bangunan', true) > 0) {
            $has_lb = true;
        }
        if ((int) get_post_meta($pid, '_ask_kamar_tidur', true) > 0) {
            $has_kt = true;
        }
    }
    $facets = [
        'locations' => array_keys($locations),
        'types' => array_keys($types),
        'hasLandArea' => $has_lt,
        'hasBuildingArea' => $has_lb,
        'hasBedrooms' => $has_kt,
    ];
    set_transient('ask_property_facets_v1', $facets, 5 * MINUTE_IN_SECONDS);
    return $facets;
}

/**
 * Validate and store one inquiry/newsletter submission.
 *
 * @return array{ok: bool, message: string, status: int, code: string}
 */
function ask_public_inquiry_submit(array $data): array {
    $fail = fn(string $message, string $code, int $status = 422) => [
        'ok' => false,
        'message' => $message,
        'status' => $status,
        'code' => $code,
    ];

    if (!empty($data['website'])) {
        return ['ok' => true, 'message' => 'Permintaan diterima.', 'status' => 200, 'code' => 'ok'];
    }

    $ip = function_exists('ask_client_ip') ? ask_client_ip() : ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $rate_key = 'ask_inq_rate_' . md5($ip);
    $hits = (int) get_transient($rate_key);
    if ($hits >= 5) {
        return $fail('Terlalu banyak permintaan dalam waktu singkat. Silakan coba lagi beberapa menit lagi.', 'rate_limit', 429);
    }

    $jenis = sanitize_text_field((string) ($data['jenis'] ?? ''));
    if (!in_array($jenis, ['titip_jual', 'survei', 'kontak', 'newsletter'], true)) {
        return $fail('Jenis permintaan tidak valid.', 'invalid');
    }

    if ($jenis === 'newsletter') {
        $email = sanitize_email((string) ($data['email'] ?? ''));
        if ($email === '' || !is_email($email) || mb_strlen($email) > 200) {
            return $fail('Masukkan alamat email yang valid.', 'email');
        }
        $post_id = wp_insert_post([
            'post_type' => 'ask_inquiry',
            'post_status' => 'private',
            'post_title' => sprintf('[NEWSLETTER] %s', $email),
            'post_content' => "Jenis: newsletter\nEmail: " . $email,
        ], true);
        if (is_wp_error($post_id)) {
            return $fail('Gagal menyimpan langganan. Silakan coba lagi.', 'server', 500);
        }
        update_post_meta($post_id, '_ask_lead_status', 'baru');
        update_post_meta($post_id, '_ask_inquiry_jenis', 'newsletter');
        set_transient($rate_key, $hits + 1, 10 * MINUTE_IN_SECONDS);
        ask_public_mail_inquiry($jenis, sprintf('[NEWSLETTER] %s', $email), "Email: " . $email);
        return ['ok' => true, 'id' => $post_id, 'message' => 'Terima kasih! Email Anda telah terdaftar untuk kabar properti.', 'status' => 201, 'code' => 'newsletter_ok'];
    }

    $nama = sanitize_text_field((string) ($data['nama'] ?? ''));
    $whatsapp = sanitize_text_field((string) ($data['whatsapp'] ?? ''));
    $lokasi = sanitize_text_field((string) ($data['lokasi'] ?? ''));
    $tipe = sanitize_text_field((string) ($data['tipe'] ?? ''));
    $tujuan = sanitize_text_field((string) ($data['tujuan'] ?? ''));
    $properti_slug = sanitize_title((string) ($data['propertiSlug'] ?? ($data['properti_slug'] ?? '')));
    $topik = sanitize_text_field((string) ($data['topik'] ?? ''));
    $catatan = sanitize_textarea_field((string) ($data['catatan'] ?? ''));
    $persetujuan = !empty($data['persetujuan']);

    if (mb_strlen($nama) < 2 || mb_strlen($nama) > 120) {
        return $fail('Nama wajib diisi (2 hingga 120 karakter).', 'nama');
    }
    if (mb_strlen($lokasi) > 160 || mb_strlen($tipe) > 60 || mb_strlen($tujuan) > 60 || mb_strlen($properti_slug) > 160 || mb_strlen($topik) > 120 || mb_strlen($catatan) > 2000) {
        return $fail('Isi formulir terlalu panjang. Ringkas data yang dikirim.', 'too_long');
    }
    if ($topik !== '') {
        $catatan = $catatan !== '' ? "[$topik] $catatan" : "[$topik]";
    }
    if (mb_strlen($whatsapp) > 20 || !preg_match('/^[0-9+\-\s]{9,20}$/', $whatsapp)) {
        return $fail('Format nomor WhatsApp tidak valid.', 'whatsapp');
    }
    if (!$persetujuan) {
        return $fail('Persetujuan penggunaan data wajib dicentang.', 'consent');
    }
    if ($jenis === 'titip_jual' && ($lokasi === '' || $tipe === '' || !in_array($tujuan, ['jual', 'sewa'], true))) {
        return $fail('Lokasi, tipe properti, dan tujuan jual/sewa wajib diisi.', 'required');
    }

    $lines = ['Jenis: ' . $jenis, 'Nama: ' . $nama, 'WhatsApp: ' . $whatsapp];
    foreach (['Lokasi' => $lokasi, 'Tipe Properti' => $tipe, 'Tujuan' => $tujuan, 'Properti' => $properti_slug, 'Catatan' => $catatan] as $label => $val) {
        if ($val !== '') {
            $lines[] = $label . ': ' . $val;
        }
    }
    $title = sprintf('[%s] %s (%s)', strtoupper($jenis), $nama, $whatsapp);
    $post_id = wp_insert_post([
        'post_type' => 'ask_inquiry',
        'post_status' => 'private',
        'post_title' => $title,
        'post_content' => implode("\n", $lines),
    ], true);
    if (is_wp_error($post_id)) {
        return $fail('Gagal menyimpan permintaan. Silakan coba lagi.', 'server', 500);
    }
    update_post_meta($post_id, '_ask_lead_status', 'baru');
    update_post_meta($post_id, '_ask_inquiry_jenis', $jenis);
    set_transient($rate_key, $hits + 1, 10 * MINUTE_IN_SECONDS);
    ask_public_mail_inquiry($jenis, $title, implode("\n", $lines));
    return [
        'ok' => true,
        'id' => $post_id,
        'message' => 'Permintaan Anda telah diterima. Tim Amanah Selaras Karya akan menghubungi Anda melalui WhatsApp.',
        'status' => 201,
        'code' => 'ok',
    ];
}

function ask_public_mail_inquiry(string $jenis, string $title, string $body): void {
    $to = function_exists('ask_get_business_settings') ? (ask_get_business_settings()['email'] ?? '') : '';
    if (!$to || !is_email($to)) {
        return;
    }
    $subject = '[Amanah Selaras Karya] ' . $title;
    if (!wp_mail($to, $subject, $body)) {
        // Email is best-effort; the inquiry is already stored in WordPress.
        return;
    }
}

function ask_public_inquiry_form_notices(): array {
    return [
        'ok' => ['success', 'Permintaan Anda telah diterima. Tim Amanah Selaras Karya akan menghubungi Anda melalui WhatsApp.'],
        'newsletter_ok' => ['success', 'Terima kasih! Email Anda telah terdaftar untuk kabar properti.'],
        'nama' => ['error', 'Nama wajib diisi (2 hingga 120 karakter).'],
        'whatsapp' => ['error', 'Format nomor WhatsApp tidak valid.'],
        'consent' => ['error', 'Persetujuan penggunaan data wajib dicentang.'],
        'required' => ['error', 'Lokasi, tipe properti, dan tujuan jual/sewa wajib diisi.'],
        'too_long' => ['error', 'Isi formulir terlalu panjang. Ringkas data yang dikirim.'],
        'email' => ['error', 'Masukkan alamat email yang valid.'],
        'rate_limit' => ['error', 'Terlalu banyak permintaan dalam waktu singkat. Silakan coba lagi beberapa menit lagi.'],
        'invalid' => ['error', 'Permintaan tidak valid. Muat ulang halaman lalu coba lagi.'],
        'server' => ['error', 'Gagal menyimpan permintaan. Silakan coba lagi.'],
    ];
}

function ask_public_form_notice(): ?array {
    $status = isset($_GET['ask_form']) ? sanitize_key((string) $_GET['ask_form']) : '';
    if (!in_array($status, ['ok', 'error'], true)) {
        return null;
    }
    $code = isset($_GET['ask_code']) ? sanitize_key((string) $_GET['ask_code']) : ($status === 'ok' ? 'ok' : 'server');
    $notices = ask_public_inquiry_form_notices();
    if (!isset($notices[$code])) {
        $code = $status === 'ok' ? 'ok' : 'server';
    }
    return ['type' => $notices[$code][0], 'message' => $notices[$code][1]];
}

function ask_public_handle_inquiry_form(): void {
    $redirect = isset($_POST['redirect_to']) ? esc_url_raw(wp_unslash((string) $_POST['redirect_to'])) : '';
    $redirect = wp_validate_redirect($redirect, home_url('/'));

    $nonce_ok = isset($_POST['ask_inquiry_nonce']) && wp_verify_nonce(
        sanitize_text_field(wp_unslash((string) $_POST['ask_inquiry_nonce'])),
        'ask_inquiry_form'
    );
    if (!$nonce_ok) {
        wp_safe_redirect(add_query_arg(['ask_form' => 'error', 'ask_code' => 'invalid'], $redirect));
        exit;
    }

    $result = ask_public_inquiry_submit(wp_unslash($_POST));
    $args = $result['ok']
        ? ['ask_form' => 'ok', 'ask_code' => $result['code']]
        : ['ask_form' => 'error', 'ask_code' => $result['code']];
    wp_safe_redirect(add_query_arg($args, $redirect));
    exit;
}
add_action('admin_post_nopriv_ask_inquiry', 'ask_public_handle_inquiry_form');
add_action('admin_post_ask_inquiry', 'ask_public_handle_inquiry_form');
