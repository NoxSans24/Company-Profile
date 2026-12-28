<?php
if (!defined('ABSPATH')) {
    exit;
}

function ask_get_business_settings(): array {
    $saved = get_option('ask_business_settings', []);
    if (!is_array($saved)) {
        $saved = [];
    }

    return [
        'whatsapp_number' => isset($saved['whatsapp_number']) ? preg_replace('/[^0-9]/', '', (string) $saved['whatsapp_number']) : '',
        'whatsapp_default_message' => isset($saved['whatsapp_default_message']) && $saved['whatsapp_default_message'] !== ''
            ? (string) $saved['whatsapp_default_message']
            : 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan properti.',
        'email' => isset($saved['email']) ? sanitize_email((string) $saved['email']) : '',
        'address' => isset($saved['address']) ? sanitize_textarea_field((string) $saved['address']) : '',
        'office_hours' => isset($saved['office_hours']) ? sanitize_text_field((string) $saved['office_hours']) : '',
        'frontend_origin' => isset($saved['frontend_origin']) ? esc_url_raw((string) $saved['frontend_origin']) : '',
        'privacy_notice' => isset($saved['privacy_notice']) && $saved['privacy_notice'] !== ''
            ? sanitize_textarea_field((string) $saved['privacy_notice'])
            : 'Data Anda hanya digunakan untuk menindaklanjuti permintaan ini.',
        'instagram_url' => isset($saved['instagram_url']) ? esc_url_raw((string) $saved['instagram_url'], ['http', 'https']) : '',
        'facebook_url' => isset($saved['facebook_url']) ? esc_url_raw((string) $saved['facebook_url'], ['http', 'https']) : '',
        'youtube_url' => isset($saved['youtube_url']) ? esc_url_raw((string) $saved['youtube_url'], ['http', 'https']) : '',
        'logo_url' => isset($saved['logo_url']) ? esc_url_raw((string) $saved['logo_url'], ['http', 'https']) : '',
    ];
}

function ask_is_origin_allowed(string $request_origin): bool {
    if ($request_origin === '') {
        return false;
    }

    $normalized = untrailingslashit($request_origin);
    $configured = ask_get_allowed_origin();
    if ($configured !== '' && $normalized === $configured) {
        return true;
    }

    // Permit localhost frontend ports when WordPress runs locally; remote origins must be configured.
    $wp_host = wp_parse_url(home_url(), PHP_URL_HOST);
    $is_local_wp = in_array($wp_host, ['localhost', '127.0.0.1'], true)
        || (is_string($wp_host) && str_ends_with($wp_host, '.local'));
    if ($is_local_wp && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $normalized)) {
        return true;
    }

    return false;
}

function ask_get_allowed_origin(): string {
    if (defined('ASK_FRONTEND_ORIGIN') && is_string(ASK_FRONTEND_ORIGIN) && ASK_FRONTEND_ORIGIN !== '') {
        return untrailingslashit(ASK_FRONTEND_ORIGIN);
    }

    $settings = ask_get_business_settings();
    if ($settings['frontend_origin'] !== '') {
        return untrailingslashit($settings['frontend_origin']);
    }

    if (defined('WP_DEBUG') && WP_DEBUG) {
        return 'http://localhost:5173';
    }

    return '';
}

add_action('admin_menu', function () {
    add_options_page(
        'Pengaturan Amanah Selaras Karya',
        'Amanah Selaras Karya',
        'manage_options',
        'ask-business-settings',
        'ask_render_settings_page'
    );
});

add_action('admin_init', function () {
    register_setting('ask_business_settings_group', 'ask_business_settings', [
        'type' => 'array',
        'sanitize_callback' => function ($input) {
            if (!is_array($input)) {
                return [];
            }
            return [
                'whatsapp_number' => preg_replace('/[^0-9]/', '', (string) ($input['whatsapp_number'] ?? '')),
                'whatsapp_default_message' => sanitize_textarea_field((string) ($input['whatsapp_default_message'] ?? '')),
                'email' => sanitize_email((string) ($input['email'] ?? '')),
                'address' => sanitize_textarea_field((string) ($input['address'] ?? '')),
                'office_hours' => sanitize_text_field((string) ($input['office_hours'] ?? '')),
                'frontend_origin' => esc_url_raw((string) ($input['frontend_origin'] ?? '')),
                'privacy_notice' => sanitize_textarea_field((string) ($input['privacy_notice'] ?? '')),
                'instagram_url' => esc_url_raw((string) ($input['instagram_url'] ?? ''), ['http', 'https']),
                'facebook_url' => esc_url_raw((string) ($input['facebook_url'] ?? ''), ['http', 'https']),
                'youtube_url' => esc_url_raw((string) ($input['youtube_url'] ?? ''), ['http', 'https']),
                'logo_url' => esc_url_raw((string) ($input['logo_url'] ?? ''), ['http', 'https']),
            ];
        },
    ]);
});

function ask_render_settings_page(): void {
    if (!current_user_can('manage_options')) {
        return;
    }
    $s = ask_get_business_settings();
    ?>
    <div class="wrap">
        <h1>Pengaturan Bisnis Amanah Selaras Karya</h1>
        <p>Kosongkan field yang belum dikonfirmasi klien. Frontend hanya menampilkan data kontak yang diisi di sini.</p>
        <form method="post" action="options.php">
            <?php settings_fields('ask_business_settings_group'); ?>
            <table class="form-table">
                <tr>
                    <th><label for="ask_wa">Nomor WhatsApp Resmi (format 628...)</label></th>
                    <td><input type="text" id="ask_wa" name="ask_business_settings[whatsapp_number]" class="regular-text" value="<?php echo esc_attr($s['whatsapp_number']); ?>" placeholder="62812xxxxxxxx"></td>
                </tr>
                <tr>
                    <th><label for="ask_wa_msg">Pesan Awal WhatsApp</label></th>
                    <td><textarea id="ask_wa_msg" name="ask_business_settings[whatsapp_default_message]" rows="3" class="large-text"><?php echo esc_textarea($s['whatsapp_default_message']); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_email">Email Resmi</label></th>
                    <td><input type="email" id="ask_email" name="ask_business_settings[email]" class="regular-text" value="<?php echo esc_attr($s['email']); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_address">Alamat Kantor</label></th>
                    <td><textarea id="ask_address" name="ask_business_settings[address]" rows="3" class="large-text"><?php echo esc_textarea($s['address']); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_hours">Jam Operasional</label></th>
                    <td><input type="text" id="ask_hours" name="ask_business_settings[office_hours]" class="regular-text" value="<?php echo esc_attr($s['office_hours']); ?>"></td>
                </tr>
                <tr>
                    <th><label for="ask_origin">URL Origin Frontend React (CORS)</label></th>
                    <td><input type="url" id="ask_origin" name="ask_business_settings[frontend_origin]" class="regular-text" value="<?php echo esc_attr($s['frontend_origin']); ?>" placeholder="http://localhost:5173"></td>
                </tr>
                <tr>
                    <th><label for="ask_privacy">Pemberitahuan Penggunaan Data Pribadi</label></th>
                    <td><textarea id="ask_privacy" name="ask_business_settings[privacy_notice]" rows="3" class="large-text"><?php echo esc_textarea($s['privacy_notice']); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="ask_logo">URL Logo (opsional)</label></th>
                    <td><input type="url" id="ask_logo" name="ask_business_settings[logo_url]" class="large-text" value="<?php echo esc_attr($s['logo_url']); ?>" placeholder="Kosongkan untuk memakai logo bawaan tema"></td>
                </tr>
                <tr>
                    <th><label for="ask_instagram">URL Instagram</label></th>
                    <td><input type="url" id="ask_instagram" name="ask_business_settings[instagram_url]" class="regular-text" value="<?php echo esc_attr($s['instagram_url']); ?>" placeholder="https://instagram.com/..."></td>
                </tr>
                <tr>
                    <th><label for="ask_facebook">URL Facebook</label></th>
                    <td><input type="url" id="ask_facebook" name="ask_business_settings[facebook_url]" class="regular-text" value="<?php echo esc_attr($s['facebook_url']); ?>" placeholder="https://facebook.com/..."></td>
                </tr>
                <tr>
                    <th><label for="ask_youtube">URL YouTube</label></th>
                    <td><input type="url" id="ask_youtube" name="ask_business_settings[youtube_url]" class="regular-text" value="<?php echo esc_attr($s['youtube_url']); ?>" placeholder="https://youtube.com/..."></td>
                </tr>
            </table>
            <?php submit_button('Simpan Pengaturan'); ?>
        </form>
    </div>
    <?php
}
