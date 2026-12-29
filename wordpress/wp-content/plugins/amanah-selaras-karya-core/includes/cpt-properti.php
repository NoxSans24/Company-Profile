<?php
if (!defined('ABSPATH')) {
    exit;
}

function ask_register_post_types(): void {
    // 1. CPT Properti (publicly exposed via REST API)
    register_post_type('properti', [
        'labels' => [
            'name' => 'Properti',
            'singular_name' => 'Properti',
            'add_new_item' => 'Tambah Properti Baru',
            'edit_item' => 'Edit Properti',
            'menu_name' => 'Properti',
        ],
        'public' => true,
        'has_archive' => false,
        'show_in_rest' => true,
        'rest_base' => 'properti',
        'menu_icon' => 'dashicons-building',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt'],
        'rewrite' => ['slug' => 'properti', 'with_front' => false],
    ]);

    // 2. CPT FAQ (managed in standard WP Admin, exposed via REST API)
    register_post_type('ask_faq', [
        'labels' => [
            'name' => 'FAQ',
            'singular_name' => 'FAQ',
            'add_new_item' => 'Tambah FAQ',
            'edit_item' => 'Edit FAQ',
            'menu_name' => 'FAQ',
        ],
        'public' => false,
        'show_ui' => true,
        'show_in_rest' => true,
        'rest_base' => 'ask-faq',
        'menu_icon' => 'dashicons-editor-help',
        'supports' => ['title', 'editor', 'page-attributes'],
    ]);

    // 3. CPT Inquiry (private, admin-only, NEVER exposed via REST API)
    register_post_type('ask_inquiry', [
        'labels' => [
            'name' => 'Permintaan Masuk',
            'singular_name' => 'Permintaan',
            'menu_name' => 'Permintaan Masuk',
        ],
        'public' => false,
        'show_ui' => true,
        'show_in_rest' => false,
        'menu_icon' => 'dashicons-email-alt',
        'supports' => ['title', 'editor'],
        'capabilities' => [
            'create_posts' => 'do_not_allow',
            'edit_post' => 'manage_options',
            'read_post' => 'manage_options',
            'delete_post' => 'manage_options',
            'edit_posts' => 'manage_options',
            'edit_others_posts' => 'manage_options',
            'read_private_posts' => 'manage_options',
            'delete_posts' => 'manage_options',
            'delete_private_posts' => 'manage_options',
            'delete_others_posts' => 'manage_options',
            'edit_private_posts' => 'manage_options',
            'publish_posts' => 'manage_options',
        ],
        'map_meta_cap' => false,
    ]);

    ask_register_property_meta();
}
add_action('init', 'ask_register_post_types');

function ask_sanitize_maps_embed_url(string $url): string {
    $clean = esc_url_raw(trim($url), ['https']);
    if ($clean === '') {
        return '';
    }
    $host = strtolower((string) wp_parse_url($clean, PHP_URL_HOST));
    if (!in_array($host, ['maps.google.com', 'www.google.com'], true)) {
        return '';
    }
    $path = (string) (wp_parse_url($clean, PHP_URL_PATH) ?: '');
    if (!str_starts_with($path, '/maps')) {
        return '';
    }
    return $clean;
}

function ask_invalidate_property_facets_cache(): void {
    delete_transient('ask_property_facets_v1');
}

add_action('trashed_post', function (int $post_id) {
    if (get_post_type($post_id) === 'properti') {
        ask_invalidate_property_facets_cache();
    }
});
add_action('deleted_post', function (int $post_id) {
    if (get_post_type($post_id) === 'properti') {
        ask_invalidate_property_facets_cache();
    }
});

function ask_register_property_meta(): void {
    $string_fields = [
        '_ask_tujuan',
        '_ask_periode_sewa',
        '_ask_tipe',
        '_ask_status',
        '_ask_lokasi',
        '_ask_garasi',
        '_ask_kondisi',
        '_ask_legalitas_terverifikasi',
        '_ask_fasilitas',
        '_ask_fasilitas_sekitar',
        '_ask_peta_embed_url',
        '_ask_whatsapp_number',
        '_ask_galeri_ids',
    ];

    foreach ($string_fields as $key) {
        register_post_meta('properti', $key, [
            'type' => 'string',
            'single' => true,
            'show_in_rest' => true,
            'sanitize_callback' => $key === '_ask_peta_embed_url' ? 'ask_sanitize_maps_embed_url' : 'sanitize_textarea_field',
            'auth_callback' => fn() => current_user_can('edit_posts'),
        ]);
    }

    $int_fields = [
        '_ask_harga',
        '_ask_luas_tanah',
        '_ask_luas_bangunan',
        '_ask_kamar_tidur',
        '_ask_kamar_mandi',
    ];

    foreach ($int_fields as $key) {
        register_post_meta('properti', $key, [
            'type' => 'integer',
            'single' => true,
            'show_in_rest' => true,
            'sanitize_callback' => 'absint',
            'auth_callback' => fn() => current_user_can('edit_posts'),
        ]);
    }

    register_post_meta('properti', '_ask_unggulan', [
        'type' => 'boolean',
        'single' => true,
        'show_in_rest' => true,
        'sanitize_callback' => 'rest_sanitize_boolean',
        'auth_callback' => fn() => current_user_can('edit_posts'),
    ]);
}

add_action('add_meta_boxes', function () {
    add_meta_box(
        'ask_properti_details',
        'Detail & Spesifikasi Properti (Amanah Selaras Karya)',
        'ask_render_property_metabox',
        'properti',
        'normal',
        'high'
    );
});

function ask_render_property_metabox(WP_Post $post): void {
    wp_nonce_field('ask_save_properti_meta', 'ask_properti_nonce');
    $get = fn(string $k) => get_post_meta($post->ID, $k, true);
    ?>
    <table class="form-table">
        <tr>
            <th><label for="ask_tujuan">Tujuan Transaksi</label></th>
            <td>
                <select name="ask_tujuan" id="ask_tujuan">
                    <option value="jual" <?php selected($get('_ask_tujuan'), 'jual'); ?>>Dijual</option>
                    <option value="sewa" <?php selected($get('_ask_tujuan'), 'sewa'); ?>>Disewa</option>
                </select>
            </td>
        </tr>
        <tr>
            <th><label for="ask_periode_sewa">Periode Sewa</label></th>
            <td>
                <select name="ask_periode_sewa" id="ask_periode_sewa">
                    <option value="tahun" <?php selected($get('_ask_periode_sewa') ?: 'tahun', 'tahun'); ?>>Per Tahun</option>
                    <option value="bulan" <?php selected($get('_ask_periode_sewa'), 'bulan'); ?>>Per Bulan</option>
                </select>
                <p class="description">Berlaku jika Tujuan Transaksi dipilih Disewa.</p>
            </td>
        </tr>
        <tr>
            <th><label for="ask_status">Status Ketersediaan</label></th>
            <td>
                <select name="ask_status" id="ask_status">
                    <option value="tersedia" <?php selected($get('_ask_status') ?: 'tersedia', 'tersedia'); ?>>Tersedia</option>
                    <option value="siap_huni" <?php selected($get('_ask_status'), 'siap_huni'); ?>>Siap Huni</option>
                    <option value="terjual" <?php selected($get('_ask_status'), 'terjual'); ?>>Terjual</option>
                    <option value="tersewa" <?php selected($get('_ask_status'), 'tersewa'); ?>>Tersewa</option>
                </select>
            </td>
        </tr>
        <tr>
            <th><label for="ask_tipe">Tipe Properti</label></th>
            <td>
                <select name="ask_tipe" id="ask_tipe">
                    <?php
                    $types = [
                        'rumah_primary' => 'Rumah Primary',
                        'rumah_secondary' => 'Rumah Secondary',
                        'tanah_kavling' => 'Tanah Kavling',
                        'ruko' => 'Ruko',
                        'apartemen' => 'Apartemen',
                        'komersial' => 'Properti Komersial',
                    ];
                    foreach ($types as $val => $label) {
                        printf('<option value="%s" %s>%s</option>', esc_attr($val), selected($get('_ask_tipe'), $val, false), esc_html($label));
                    }
                    ?>
                </select>
            </td>
        </tr>
        <tr>
            <th><label for="ask_harga">Harga (Rupiah, angka saja)</label></th>
            <td><input type="number" min="0" name="ask_harga" id="ask_harga" class="regular-text" value="<?php echo esc_attr((string) $get('_ask_harga')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_lokasi">Lokasi / Kawasan</label></th>
            <td><input type="text" name="ask_lokasi" id="ask_lokasi" class="regular-text" value="<?php echo esc_attr((string) $get('_ask_lokasi')); ?>" placeholder="Contoh: BSD City, Tangerang"></td>
        </tr>
        <tr>
            <th><label for="ask_luas_tanah">Luas Tanah (m²)</label></th>
            <td><input type="number" min="0" name="ask_luas_tanah" id="ask_luas_tanah" class="small-text" value="<?php echo esc_attr((string) $get('_ask_luas_tanah')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_luas_bangunan">Luas Bangunan (m²)</label></th>
            <td><input type="number" min="0" name="ask_luas_bangunan" id="ask_luas_bangunan" class="small-text" value="<?php echo esc_attr((string) $get('_ask_luas_bangunan')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_kamar_tidur">Kamar Tidur</label></th>
            <td><input type="number" min="0" name="ask_kamar_tidur" id="ask_kamar_tidur" class="small-text" value="<?php echo esc_attr((string) $get('_ask_kamar_tidur')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_kamar_mandi">Kamar Mandi</label></th>
            <td><input type="number" min="0" name="ask_kamar_mandi" id="ask_kamar_mandi" class="small-text" value="<?php echo esc_attr((string) $get('_ask_kamar_mandi')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_garasi">Garasi / Carport</label></th>
            <td><input type="text" name="ask_garasi" id="ask_garasi" class="regular-text" value="<?php echo esc_attr((string) $get('_ask_garasi')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_kondisi">Kondisi Fisik (jujur & terverifikasi)</label></th>
            <td><textarea name="ask_kondisi" id="ask_kondisi" rows="3" class="large-text"><?php echo esc_textarea((string) $get('_ask_kondisi')); ?></textarea></td>
        </tr>
        <tr>
            <th><label for="ask_legalitas_terverifikasi">Status Legalitas (isi hanya jika sudah diverifikasi)</label></th>
            <td><input type="text" name="ask_legalitas_terverifikasi" id="ask_legalitas_terverifikasi" class="regular-text" value="<?php echo esc_attr((string) $get('_ask_legalitas_terverifikasi')); ?>" placeholder="Kosongkan jika belum diverifikasi"></td>
        </tr>
        <tr>
            <th><label for="ask_fasilitas">Fasilitas Properti (satu per baris)</label></th>
            <td><textarea name="ask_fasilitas" id="ask_fasilitas" rows="3" class="large-text"><?php echo esc_textarea((string) $get('_ask_fasilitas')); ?></textarea></td>
        </tr>
        <tr>
            <th><label for="ask_fasilitas_sekitar">Fasilitas Sekitar (satu per baris, isi jika terverifikasi)</label></th>
            <td><textarea name="ask_fasilitas_sekitar" id="ask_fasilitas_sekitar" rows="3" class="large-text"><?php echo esc_textarea((string) $get('_ask_fasilitas_sekitar')); ?></textarea></td>
        </tr>
        <tr>
            <th><label for="ask_whatsapp_number">Nomor WhatsApp Agen Properti (opsional)</label></th>
            <td><input type="text" name="ask_whatsapp_number" id="ask_whatsapp_number" class="regular-text" value="<?php echo esc_attr((string) $get('_ask_whatsapp_number')); ?>" placeholder="62812xxxxxxxx"></td>
        </tr>
        <tr>
            <th><label for="ask_peta_embed_url">URL Peta Google Maps (opsional)</label></th>
            <td><input type="url" name="ask_peta_embed_url" id="ask_peta_embed_url" class="large-text" value="<?php echo esc_attr((string) $get('_ask_peta_embed_url')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_galeri_ids">ID Media Galeri (pisah koma, opsional)</label></th>
            <td><input type="text" name="ask_galeri_ids" id="ask_galeri_ids" class="regular-text" value="<?php echo esc_attr((string) $get('_ask_galeri_ids')); ?>"></td>
        </tr>
        <tr>
            <th><label for="ask_unggulan">Tampilkan sebagai Unggulan di Beranda</label></th>
            <td><input type="checkbox" name="ask_unggulan" id="ask_unggulan" value="1" <?php checked((bool) $get('_ask_unggulan'), true); ?>></td>
        </tr>
    </table>
    <?php
}

add_action('save_post_properti', function (int $post_id) {
    if (!isset($_POST['ask_properti_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['ask_properti_nonce'])), 'ask_save_properti_meta')) {
        return;
    }
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }
    if (!current_user_can('edit_post', $post_id)) {
        return;
    }

    $allowed_tujuan = ['jual', 'sewa'];
    $tujuan = isset($_POST['ask_tujuan']) ? sanitize_text_field(wp_unslash($_POST['ask_tujuan'])) : 'jual';
    update_post_meta($post_id, '_ask_tujuan', in_array($tujuan, $allowed_tujuan, true) ? $tujuan : 'jual');

    $allowed_periode = ['tahun', 'bulan'];
    $periode_sewa = isset($_POST['ask_periode_sewa']) ? sanitize_text_field(wp_unslash($_POST['ask_periode_sewa'])) : 'tahun';
    update_post_meta($post_id, '_ask_periode_sewa', in_array($periode_sewa, $allowed_periode, true) ? $periode_sewa : 'tahun');

    $allowed_status = ['tersedia', 'siap_huni', 'terjual', 'tersewa'];
    $status = isset($_POST['ask_status']) ? sanitize_text_field(wp_unslash($_POST['ask_status'])) : 'tersedia';
    update_post_meta($post_id, '_ask_status', in_array($status, $allowed_status, true) ? $status : 'tersedia');

    $text_map = [
        'ask_tipe' => '_ask_tipe',
        'ask_lokasi' => '_ask_lokasi',
        'ask_garasi' => '_ask_garasi',
        'ask_legalitas_terverifikasi' => '_ask_legalitas_terverifikasi',
        'ask_galeri_ids' => '_ask_galeri_ids',
    ];
    foreach ($text_map as $post_key => $meta_key) {
        if (isset($_POST[$post_key])) {
            update_post_meta($post_id, $meta_key, sanitize_text_field(wp_unslash($_POST[$post_key])));
        }
    }

    $textarea_map = [
        'ask_kondisi' => '_ask_kondisi',
        'ask_fasilitas' => '_ask_fasilitas',
        'ask_fasilitas_sekitar' => '_ask_fasilitas_sekitar',
    ];
    foreach ($textarea_map as $post_key => $meta_key) {
        if (isset($_POST[$post_key])) {
            update_post_meta($post_id, $meta_key, sanitize_textarea_field(wp_unslash($_POST[$post_key])));
        }
    }

    if (isset($_POST['ask_peta_embed_url'])) {
        update_post_meta($post_id, '_ask_peta_embed_url', ask_sanitize_maps_embed_url((string) wp_unslash($_POST['ask_peta_embed_url'])));
    }
    if (isset($_POST['ask_whatsapp_number'])) {
        update_post_meta($post_id, '_ask_whatsapp_number', preg_replace('/[^0-9]/', '', (string) wp_unslash($_POST['ask_whatsapp_number'])));
    }

    $int_map = [
        'ask_harga' => '_ask_harga',
        'ask_luas_tanah' => '_ask_luas_tanah',
        'ask_luas_bangunan' => '_ask_luas_bangunan',
        'ask_kamar_tidur' => '_ask_kamar_tidur',
        'ask_kamar_mandi' => '_ask_kamar_mandi',
    ];
    foreach ($int_map as $post_key => $meta_key) {
        if (isset($_POST[$post_key]) && $_POST[$post_key] !== '') {
            update_post_meta($post_id, $meta_key, absint($_POST[$post_key]));
        } else {
            delete_post_meta($post_id, $meta_key);
        }
    }

    update_post_meta($post_id, '_ask_unggulan', !empty($_POST['ask_unggulan']));
    ask_invalidate_property_facets_cache();
});
