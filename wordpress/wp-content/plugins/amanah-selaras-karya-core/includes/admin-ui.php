<?php
if (!defined('ABSPATH')) {
    exit;
}

/* -------------------------------------------------------------------------
 * FAQ meta (category)
 * ---------------------------------------------------------------------- */
add_action('add_meta_boxes', function () {
    add_meta_box('ask_faq_category_box', 'Kategori FAQ', 'ask_render_faq_category_box', 'ask_faq', 'side');
    add_meta_box('ask_article_meta_box', 'Detail Artikel', 'ask_render_article_meta_box', 'post', 'side');
    add_meta_box('ask_properti_extra_box', 'Pengaturan Tambahan Properti', 'ask_render_property_extra_box', 'properti', 'normal', 'default');
    add_meta_box('ask_inquiry_details_box', 'Detail Permintaan', 'ask_render_inquiry_box', 'ask_inquiry', 'normal', 'high');
});

function ask_render_faq_category_box(WP_Post $post): void {
    wp_nonce_field('ask_save_faq_category', 'ask_faq_category_nonce');
    $val = (string) get_post_meta($post->ID, '_ask_faq_category', true);
    ?>
    <p>
        <label for="ask_faq_category">Kategori</label>
        <input type="text" id="ask_faq_category" name="ask_faq_category" class="widefat" value="<?php echo esc_attr($val); ?>" placeholder="Umum">
    </p>
    <?php
}

add_action('save_post_ask_faq', function (int $post_id) {
    if (!isset($_POST['ask_faq_category_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['ask_faq_category_nonce'])), 'ask_save_faq_category')) {
        return;
    }
    if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || !current_user_can('edit_post', $post_id)) {
        return;
    }
    if (isset($_POST['ask_faq_category'])) {
        update_post_meta($post_id, '_ask_faq_category', sanitize_text_field(wp_unslash($_POST['ask_faq_category'])));
    }
});

function ask_render_article_meta_box(WP_Post $post): void {
    wp_nonce_field('ask_save_article_meta', 'ask_article_meta_nonce');
    $category = (string) get_post_meta($post->ID, '_ask_article_category', true);
    $cover = (string) get_post_meta($post->ID, '_ask_article_cover_url', true);
    ?>
    <p>
        <label for="ask_article_category">Kategori Artikel</label>
        <input type="text" id="ask_article_category" name="ask_article_category" class="widefat" value="<?php echo esc_attr($category); ?>" placeholder="Panduan Properti">
    </p>
    <p>
        <label for="ask_article_cover_url">URL Gambar Sampul (opsional)</label>
        <input type="url" id="ask_article_cover_url" name="ask_article_cover_url" class="widefat" value="<?php echo esc_attr($cover); ?>" placeholder="https://...">
        <span class="description">Dipakai bila Featured Image belum diatur.</span>
    </p>
    <?php
}

add_action('save_post_post', function (int $post_id) {
    if (!isset($_POST['ask_article_meta_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['ask_article_meta_nonce'])), 'ask_save_article_meta')) {
        return;
    }
    if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || !current_user_can('edit_post', $post_id)) {
        return;
    }
    if (get_post_type($post_id) !== 'post') {
        return;
    }
    if (isset($_POST['ask_article_category'])) {
        update_post_meta($post_id, '_ask_article_category', sanitize_text_field(wp_unslash($_POST['ask_article_category'])));
    }
    if (isset($_POST['ask_article_cover_url'])) {
        $clean = esc_url_raw(trim((string) wp_unslash($_POST['ask_article_cover_url'])), ['http', 'https']);
        if ($clean !== '') {
            update_post_meta($post_id, '_ask_article_cover_url', $clean);
        } else {
            delete_post_meta($post_id, '_ask_article_cover_url');
        }
    }
});

/* -------------------------------------------------------------------------
 * Properti extra fields (KPR, brosur, URL gambar eksternal)
 * ---------------------------------------------------------------------- */
function ask_render_property_extra_box(WP_Post $post): void {
    wp_nonce_field('ask_save_properti_extra', 'ask_properti_extra_nonce');
    $enable_kpr = get_post_meta($post->ID, '_ask_enable_kpr', true);
    $kpr_checked = $enable_kpr === '' ? true : (bool) $enable_kpr;
    $brochure = (string) get_post_meta($post->ID, '_ask_brochure_url', true);
    $image_urls = (string) get_post_meta($post->ID, '_ask_image_urls', true);
    ?>
    <table class="form-table">
        <tr>
            <th><label for="ask_enable_kpr">Tampilkan Simulasi KPR</label></th>
            <td><input type="checkbox" id="ask_enable_kpr" name="ask_enable_kpr" value="1" <?php checked($kpr_checked); ?>></td>
        </tr>
        <tr>
            <th><label for="ask_brochure_url">URL Brosur (PDF/gambar, opsional)</label></th>
            <td><input type="url" id="ask_brochure_url" name="ask_brochure_url" class="large-text" value="<?php echo esc_attr($brochure); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_image_urls">URL Gambar Tambahan (satu per baris, opsional)</label></th>
            <td><textarea id="ask_image_urls" name="ask_image_urls" rows="3" class="large-text"><?php echo esc_textarea($image_urls); ?></textarea></td>
        </tr>
    </table>
    <?php
}

add_action('save_post_properti', function (int $post_id) {
    if (!isset($_POST['ask_properti_extra_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['ask_properti_extra_nonce'])), 'ask_save_properti_extra')) {
        return;
    }
    if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || !current_user_can('edit_post', $post_id)) {
        return;
    }
    update_post_meta($post_id, '_ask_enable_kpr', !empty($_POST['ask_enable_kpr']) ? '1' : '0');
    if (isset($_POST['ask_brochure_url'])) {
        $brochure = esc_url_raw(trim((string) wp_unslash($_POST['ask_brochure_url'])), ['http', 'https']);
        if ($brochure !== '') {
            update_post_meta($post_id, '_ask_brochure_url', $brochure);
        } else {
            delete_post_meta($post_id, '_ask_brochure_url');
        }
    }
    if (isset($_POST['ask_image_urls'])) {
        $lines = preg_split('/\r\n|\r|\n/', (string) wp_unslash($_POST['ask_image_urls']));
        $clean_urls = [];
        foreach ((array) $lines as $line) {
            $clean = esc_url_raw(trim((string) $line), ['http', 'https']);
            if ($clean !== '') {
                $clean_urls[] = $clean;
            }
        }
        if (!empty($clean_urls)) {
            update_post_meta($post_id, '_ask_image_urls', implode("\n", $clean_urls));
        } else {
            delete_post_meta($post_id, '_ask_image_urls');
        }
    }
});

/* -------------------------------------------------------------------------
 * Inquiry detail meta box + lead status
 * ---------------------------------------------------------------------- */
function ask_inquiry_status_labels(): array {
    return [
        'baru' => 'Baru',
        'dihubungi' => 'Dihubungi',
        'terjadwal' => 'Terjadwal',
        'selesai' => 'Selesai',
    ];
}

function ask_render_inquiry_box(WP_Post $post): void {
    wp_nonce_field('ask_save_inquiry_status', 'ask_inquiry_status_nonce');
    $status = (string) (get_post_meta($post->ID, '_ask_lead_status', true) ?: 'baru');
    $jenis = (string) get_post_meta($post->ID, '_ask_inquiry_jenis', true);
    ?>
    <p><strong>Jenis:</strong> <?php echo esc_html($jenis !== '' ? $jenis : '-'); ?></p>
    <div style="white-space:pre-wrap;background:#f6f7f7;border:1px solid #dcdcde;padding:10px;border-radius:4px;"><?php echo esc_html($post->post_content); ?></div>
    <p>
        <label for="ask_lead_status"><strong>Status Tindak Lanjut</strong></label><br>
        <select id="ask_lead_status" name="ask_lead_status">
            <?php foreach (ask_inquiry_status_labels() as $val => $label) : ?>
                <option value="<?php echo esc_attr($val); ?>" <?php selected($status, $val); ?>><?php echo esc_html($label); ?></option>
            <?php endforeach; ?>
        </select>
    </p>
    <?php
}

add_action('save_post_ask_inquiry', function (int $post_id) {
    if (!isset($_POST['ask_inquiry_status_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['ask_inquiry_status_nonce'])), 'ask_save_inquiry_status')) {
        return;
    }
    if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || !current_user_can('manage_options')) {
        return;
    }
    if (get_post_type($post_id) !== 'ask_inquiry' || !isset($_POST['ask_lead_status'])) {
        return;
    }
    $status = sanitize_text_field(wp_unslash($_POST['ask_lead_status']));
    if (!array_key_exists($status, ask_inquiry_status_labels())) {
        return;
    }
    update_post_meta($post_id, '_ask_lead_status', $status);
    if (function_exists('ask_log_activity')) {
        $post = get_post($post_id);
        ask_log_activity('inquiry.update', ($post ? $post->post_title : '') . ' -> ' . $status);
    }
});

/* -------------------------------------------------------------------------
 * Admin list columns
 * ---------------------------------------------------------------------- */
add_filter('manage_properti_posts_columns', function (array $columns): array {
    $out = [];
    foreach ($columns as $key => $label) {
        $out[$key] = $label;
        if ($key === 'title') {
            $out['ask_harga'] = 'Harga';
            $out['ask_tujuan'] = 'Tujuan';
            $out['ask_lokasi'] = 'Lokasi';
            $out['ask_unggulan'] = 'Unggulan';
        }
    }
    return $out;
});

add_action('manage_properti_posts_custom_column', function (string $column, int $post_id) {
    if ($column === 'ask_harga') {
        $harga = (int) get_post_meta($post_id, '_ask_harga', true);
        echo $harga > 0 ? esc_html('Rp ' . number_format($harga, 0, ',', '.')) : '&mdash;';
    } elseif ($column === 'ask_tujuan') {
        echo esc_html(get_post_meta($post_id, '_ask_tujuan', true) === 'sewa' ? 'Disewa' : 'Dijual');
    } elseif ($column === 'ask_lokasi') {
        echo esc_html((string) get_post_meta($post_id, '_ask_lokasi', true));
    } elseif ($column === 'ask_unggulan') {
        echo get_post_meta($post_id, '_ask_unggulan', true) ? 'Ya' : '&mdash;';
    }
}, 10, 2);

add_filter('manage_ask_inquiry_posts_columns', function (array $columns): array {
    $out = [];
    foreach ($columns as $key => $label) {
        $out[$key] = $label;
        if ($key === 'title') {
            $out['ask_jenis'] = 'Jenis';
            $out['ask_status'] = 'Status';
        }
    }
    unset($out['date']);
    $out['date'] = 'Tanggal';
    return $out;
});

add_action('manage_ask_inquiry_posts_custom_column', function (string $column, int $post_id) {
    if ($column === 'ask_jenis') {
        $jenis = (string) get_post_meta($post_id, '_ask_inquiry_jenis', true);
        echo esc_html($jenis !== '' ? $jenis : '&mdash;');
    } elseif ($column === 'ask_status') {
        $status = (string) (get_post_meta($post_id, '_ask_lead_status', true) ?: 'baru');
        $labels = ask_inquiry_status_labels();
        echo esc_html($labels[$status] ?? $status);
    }
}, 10, 2);

/* -------------------------------------------------------------------------
 * Halaman "Konten Situs" (options-general.php?page=ask-site-content)
 * ---------------------------------------------------------------------- */
add_action('admin_menu', function () {
    add_options_page(
        'Konten Situs',
        'Konten Situs',
        'manage_options',
        'ask-site-content',
        'ask_render_site_content_page'
    );
});

add_action('admin_init', function () {
    register_setting('ask_site_content_group', 'ask_site_content', [
        'type' => 'array',
        'sanitize_callback' => 'ask_admin_ui_sanitize_site_content',
    ]);
});

function ask_admin_ui_sanitize_testimonial_lines(string $raw): array {
    $out = [];
    foreach (preg_split('/\r\n|\r|\n/', $raw) as $line) {
        if (trim($line) === '') {
            continue;
        }
        $parts = array_map('trim', explode('|', $line, 9));
        if (count($parts) < 4) {
            continue;
        }
        $name = sanitize_text_field($parts[0]);
        $role = sanitize_text_field($parts[1]);
        $rating = max(1, min(5, (int) $parts[2]));
        $quote = sanitize_textarea_field($parts[3]);
        $avatar_raw = $parts[4] ?? '';
        $avatar = str_starts_with($avatar_raw, '/images/')
            ? sanitize_text_field($avatar_raw)
            : esc_url_raw($avatar_raw, ['http', 'https']);
        $prop_img_raw = $parts[5] ?? '';
        $prop_img = str_starts_with($prop_img_raw, '/images/')
            ? sanitize_text_field($prop_img_raw)
            : esc_url_raw($prop_img_raw, ['http', 'https']);
        $prop_label = sanitize_text_field($parts[6] ?? '');
        $prop_title = sanitize_text_field($parts[7] ?? '');
        $prop_slug = sanitize_title($parts[8] ?? '');
        if ($name !== '' && $quote !== '') {
            $out[] = [
                'name' => $name,
                'role' => $role,
                'quote' => $quote,
                'avatarUrl' => $avatar,
                'rating' => $rating,
                'propertyImageUrl' => $prop_img,
                'propertyLabel' => $prop_label,
                'propertyTitle' => $prop_title,
                'propertySlug' => $prop_slug,
            ];
        }
    }
    return array_slice($out, 0, 12);
}

function ask_admin_ui_testimonials_to_lines(array $testimonials): string {
    $lines = [];
    foreach ($testimonials as $t) {
        $cols = [
            (string) ($t['name'] ?? ''),
            (string) ($t['role'] ?? ''),
            (string) ($t['rating'] ?? 5),
            (string) ($t['quote'] ?? ''),
            (string) ($t['avatarUrl'] ?? ''),
        ];
        $extra = [
            (string) ($t['propertyImageUrl'] ?? ''),
            (string) ($t['propertyLabel'] ?? ''),
            (string) ($t['propertyTitle'] ?? ''),
            (string) ($t['propertySlug'] ?? ''),
        ];
        if (implode('', $extra) !== '') {
            $cols = array_merge($cols, $extra);
        }
        $lines[] = implode(' | ', $cols);
    }
    return implode("\n", $lines);
}

function ask_admin_ui_sanitize_site_content($input): array {
    if (!is_array($input)) {
        return [];
    }
    $media_path = function (string $val, string $fallback): string {
        $v = trim($val);
        if ($v === '') {
            return $fallback;
        }
        if (str_starts_with($v, '/images/')) {
            return sanitize_text_field($v);
        }
        $clean = esc_url_raw($v, ['http', 'https']);
        return $clean !== '' ? $clean : $fallback;
    };

    if (isset($input['testimonials']) && is_string($input['testimonials'])) {
        $testimonials = ask_admin_ui_sanitize_testimonial_lines($input['testimonials']);
    } elseif (!empty($input['testimonials']) && is_array($input['testimonials'])) {
        $testimonials = [];
        foreach (array_slice($input['testimonials'], 0, 12) as $t) {
            if (!is_array($t)) {
                continue;
            }
            $name = sanitize_text_field((string) ($t['name'] ?? ''));
            $quote = sanitize_textarea_field((string) ($t['quote'] ?? ''));
            if ($name === '' || $quote === '') {
                continue;
            }
            $avatar_raw = trim((string) ($t['avatarUrl'] ?? ''));
            if (str_starts_with($avatar_raw, '/images/')) {
                $avatar = sanitize_text_field($avatar_raw);
            } else {
                $avatar = esc_url_raw($avatar_raw, ['http', 'https']);
            }
            $prop_img_raw = trim((string) ($t['propertyImageUrl'] ?? ''));
            $prop_img = str_starts_with($prop_img_raw, '/images/')
                ? sanitize_text_field($prop_img_raw)
                : esc_url_raw($prop_img_raw, ['http', 'https']);
            $testimonials[] = [
                'name' => $name,
                'role' => sanitize_text_field((string) ($t['role'] ?? '')),
                'quote' => $quote,
                'avatarUrl' => $avatar,
                'rating' => max(1, min(5, (int) ($t['rating'] ?? 5))),
                'propertyImageUrl' => $prop_img,
                'propertyLabel' => sanitize_text_field((string) ($t['propertyLabel'] ?? '')),
                'propertyTitle' => sanitize_text_field((string) ($t['propertyTitle'] ?? '')),
                'propertySlug' => sanitize_title((string) ($t['propertySlug'] ?? '')),
            ];
        }
    } else {
        $testimonials = [];
    }

    return [
        'heroEyebrow' => sanitize_text_field((string) ($input['heroEyebrow'] ?? '')),
        'heroHeadline' => sanitize_text_field((string) ($input['heroHeadline'] ?? '')),
        'heroSubtitle' => sanitize_textarea_field((string) ($input['heroSubtitle'] ?? '')),
        'heroCtaPrimary' => sanitize_text_field((string) ($input['heroCtaPrimary'] ?? 'Cari Properti')),
        'heroCtaSecondary' => sanitize_text_field((string) ($input['heroCtaSecondary'] ?? 'Titip Jual / Sewa Properti')),
        'heroImageUrl' => $media_path((string) ($input['heroImageUrl'] ?? ''), '/images/ask-hero.jpg'),
        'featuredPropertyId' => sanitize_text_field((string) ($input['featuredPropertyId'] ?? '')),
        'aboutIntro' => sanitize_textarea_field((string) ($input['aboutIntro'] ?? '')),
        'vision' => sanitize_textarea_field((string) ($input['vision'] ?? '')),
        'aboutImageUrl' => $media_path((string) ($input['aboutImageUrl'] ?? ''), '/images/ask-house-cluster.jpg'),
        'testimonials' => $testimonials,
        'footerDescription' => sanitize_textarea_field((string) ($input['footerDescription'] ?? '')),
        'copyrightText' => sanitize_text_field((string) ($input['copyrightText'] ?? '')),
    ];
}

function ask_render_site_content_page(): void {
    if (!current_user_can('manage_options')) {
        return;
    }
    $c = function_exists('ask_get_site_content') ? ask_get_site_content() : [];
    $testimonials = is_array($c['testimonials'] ?? null) ? $c['testimonials'] : [];
    ?>
    <div class="wrap">
        <h1>Konten Situs</h1>
        <p>Konten halaman utama dan footer. Kosongkan testimoni bila belum ada data klien yang terverifikasi.</p>
        <form method="post" action="options.php">
            <?php settings_fields('ask_site_content_group'); ?>
            <table class="form-table">
                <tr>
                    <th><label for="ask_hero_eyebrow">Hero: Eyebrow</label></th>
                    <td><input type="text" id="ask_hero_eyebrow" name="ask_site_content[heroEyebrow]" class="large-text" value="<?php echo esc_attr((string) ($c['heroEyebrow'] ?? '')); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_hero_headline">Hero: Headline</label></th>
                    <td><input type="text" id="ask_hero_headline" name="ask_site_content[heroHeadline]" class="large-text" value="<?php echo esc_attr((string) ($c['heroHeadline'] ?? '')); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_hero_subtitle">Hero: Subjudul</label></th>
                    <td><textarea id="ask_hero_subtitle" name="ask_site_content[heroSubtitle]" rows="3" class="large-text"><?php echo esc_textarea((string) ($c['heroSubtitle'] ?? '')); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_hero_cta_primary">Hero: Tombol Utama</label></th>
                    <td><input type="text" id="ask_hero_cta_primary" name="ask_site_content[heroCtaPrimary]" class="regular-text" value="<?php echo esc_attr((string) ($c['heroCtaPrimary'] ?? '')); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_hero_cta_secondary">Hero: Tombol Sekunder</label></th>
                    <td><input type="text" id="ask_hero_cta_secondary" name="ask_site_content[heroCtaSecondary]" class="regular-text" value="<?php echo esc_attr((string) ($c['heroCtaSecondary'] ?? '')); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_hero_image">Hero: URL Gambar</label></th>
                    <td><input type="text" id="ask_hero_image" name="ask_site_content[heroImageUrl]" class="large-text" value="<?php echo esc_attr((string) ($c['heroImageUrl'] ?? '')); ?>" placeholder="/images/ask-hero.jpg"></td>
                </tr>
                <tr>
                    <th><label for="ask_featured_property">ID Properti Unggulan Beranda (opsional)</label></th>
                    <td><input type="text" id="ask_featured_property" name="ask_site_content[featuredPropertyId]" class="regular-text" value="<?php echo esc_attr((string) ($c['featuredPropertyId'] ?? '')); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_about_intro">Tentang: Intro</label></th>
                    <td><textarea id="ask_about_intro" name="ask_site_content[aboutIntro]" rows="4" class="large-text"><?php echo esc_textarea((string) ($c['aboutIntro'] ?? '')); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_vision">Visi</label></th>
                    <td><textarea id="ask_vision" name="ask_site_content[vision]" rows="3" class="large-text"><?php echo esc_textarea((string) ($c['vision'] ?? '')); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_about_image">Tentang: URL Gambar</label></th>
                    <td><input type="text" id="ask_about_image" name="ask_site_content[aboutImageUrl]" class="large-text" value="<?php echo esc_attr((string) ($c['aboutImageUrl'] ?? '')); ?>" placeholder="/images/ask-house-cluster.jpg"></td>
                </tr>
                <tr>
                    <th><label for="ask_testimonials">Testimoni</label></th>
                    <td>
                        <textarea id="ask_testimonials" name="ask_site_content[testimonials]" rows="6" class="large-text"><?php echo esc_textarea(ask_admin_ui_testimonials_to_lines($testimonials)); ?></textarea>
                        <p class="description">Satu testimoni per baris: <code>Nama | Peran | Rating 1-5 | Kutipan | URL Avatar (opsional)</code></p>
                    </td>
                </tr>
                <tr>
                    <th><label for="ask_footer_desc">Footer: Deskripsi</label></th>
                    <td><textarea id="ask_footer_desc" name="ask_site_content[footerDescription]" rows="3" class="large-text"><?php echo esc_textarea((string) ($c['footerDescription'] ?? '')); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_copyright">Teks Hak Cipta</label></th>
                    <td><input type="text" id="ask_copyright" name="ask_site_content[copyrightText]" class="large-text" value="<?php echo esc_attr((string) ($c['copyrightText'] ?? '')); ?>"></td>
                </tr>
            </table>
            <?php submit_button('Simpan Konten Situs'); ?>
        </form>
    </div>
    <?php
}
