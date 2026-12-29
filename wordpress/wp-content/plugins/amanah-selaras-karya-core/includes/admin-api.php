<?php
if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    register_rest_route('ask/v1', '/admin/login', [
        'methods' => 'POST',
        'callback' => 'ask_admin_login',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/admin/logout', [
        'methods' => 'POST',
        'callback' => 'ask_admin_logout',
        'permission_callback' => 'ask_admin_permission',
    ]);

    register_rest_route('ask/v1', '/admin/me', [
        'methods' => 'GET',
        'callback' => 'ask_admin_me',
        'permission_callback' => 'ask_admin_permission',
    ]);

    register_rest_route('ask/v1', '/admin/change-password', [
        'methods' => 'POST',
        'callback' => 'ask_admin_change_password',
        'permission_callback' => 'ask_admin_permission',
    ]);

    register_rest_route('ask/v1', '/admin/stats', [
        'methods' => 'GET',
        'callback' => 'ask_admin_get_stats',
        'permission_callback' => 'ask_admin_content_permission',
    ]);

    register_rest_route('ask/v1', '/admin/trash', [
        'methods' => 'GET',
        'callback' => 'ask_admin_get_trash',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/trash/restore', [
        'methods' => 'POST',
        'callback' => 'ask_admin_restore_trash',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/trash/delete', [
        'methods' => 'POST',
        'callback' => 'ask_admin_delete_trash',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/activity', [
        'methods' => 'GET',
        'callback' => 'ask_admin_get_activity',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/users', [
        [
            'methods' => 'GET',
            'callback' => 'ask_admin_get_users',
            'permission_callback' => 'ask_admin_manage_permission',
        ],
        [
            'methods' => 'POST',
            'callback' => 'ask_admin_create_user',
            'permission_callback' => 'ask_admin_manage_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/users/(?P<id>\d+)', [
        [
            'methods' => 'PUT',
            'callback' => 'ask_admin_update_user',
            'permission_callback' => 'ask_admin_manage_permission',
        ],
        [
            'methods' => 'DELETE',
            'callback' => 'ask_admin_delete_user',
            'permission_callback' => 'ask_admin_manage_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/properties', [
        [
            'methods' => 'GET',
            'callback' => 'ask_admin_get_properties',
            'permission_callback' => 'ask_admin_content_permission',
        ],
        [
            'methods' => 'POST',
            'callback' => 'ask_admin_create_property',
            'permission_callback' => 'ask_admin_content_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/properties/(?P<id>\d+)', [
        [
            'methods' => 'GET',
            'callback' => 'ask_admin_get_property',
            'permission_callback' => 'ask_admin_content_permission',
        ],
        [
            'methods' => 'PUT',
            'callback' => 'ask_admin_update_property',
            'permission_callback' => 'ask_admin_content_permission',
        ],
        [
            'methods' => 'DELETE',
            'callback' => 'ask_admin_delete_property',
            'permission_callback' => 'ask_admin_content_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/inquiries', [
        'methods' => 'GET',
        'callback' => 'ask_admin_get_inquiries',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/inquiries/(?P<id>\d+)', [
        'methods' => 'PUT',
        'callback' => 'ask_admin_update_inquiry',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/content', [
        [
            'methods' => 'GET',
            'callback' => 'ask_admin_get_content',
            'permission_callback' => 'ask_admin_manage_permission',
        ],
        [
            'methods' => 'PUT',
            'callback' => 'ask_admin_update_content',
            'permission_callback' => 'ask_admin_manage_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/settings', [
        'methods' => 'PUT',
        'callback' => 'ask_admin_update_settings',
        'permission_callback' => 'ask_admin_manage_permission',
    ]);

    register_rest_route('ask/v1', '/admin/media', [
        'methods' => 'POST',
        'callback' => 'ask_admin_upload_media',
        'permission_callback' => 'ask_admin_media_permission',
    ]);

    register_rest_route('ask/v1', '/admin/faqs', [
        [
            'methods' => 'GET',
            'callback' => 'ask_admin_get_faqs',
            'permission_callback' => 'ask_admin_content_permission',
        ],
        [
            'methods' => 'POST',
            'callback' => 'ask_admin_create_faq',
            'permission_callback' => 'ask_admin_content_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/faqs/(?P<id>\d+)', [
        'methods' => 'DELETE',
        'callback' => 'ask_admin_delete_faq',
        'permission_callback' => 'ask_admin_content_permission',
    ]);

    register_rest_route('ask/v1', '/admin/articles', [
        [
            'methods' => 'GET',
            'callback' => 'ask_admin_get_articles',
            'permission_callback' => 'ask_admin_content_permission',
        ],
        [
            'methods' => 'POST',
            'callback' => 'ask_admin_create_article',
            'permission_callback' => 'ask_admin_content_permission',
        ],
    ]);

    register_rest_route('ask/v1', '/admin/articles/(?P<id>\d+)', [
        [
            'methods' => 'PUT',
            'callback' => 'ask_admin_update_article',
            'permission_callback' => 'ask_admin_content_permission',
        ],
        [
            'methods' => 'DELETE',
            'callback' => 'ask_admin_delete_article',
            'permission_callback' => 'ask_admin_content_permission',
        ],
    ]);
});

function ask_extract_bearer_token(WP_REST_Request $request): string {
    $auth = (string) $request->get_header('authorization');
    if (preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($auth), $m)) {
        return strtolower($m[1]);
    }
    return '';
}

function ask_admin_user_role_allowed(WP_User $user): bool {
    foreach ((array) $user->roles as $role) {
        if (in_array($role, ask_allowed_admin_roles(), true)) {
            return true;
        }
    }
    return false;
}

function ask_admin_token_user_allowed(WP_User $user): bool {
    return user_can($user, 'edit_posts') && ask_admin_user_role_allowed($user);
}

function ask_admin_permission(WP_REST_Request $request): bool {
    if (current_user_can('edit_posts') && ask_admin_user_role_allowed(wp_get_current_user())) {
        return true;
    }

    $token = ask_extract_bearer_token($request);
    if ($token === '') {
        return false;
    }

    $hash = hash('sha256', $token);
    $users = get_users([
        'meta_key' => '_ask_api_token_hash',
        'meta_value' => $hash,
        'number' => 1,
    ]);

    if (!empty($users)) {
        $user = $users[0];
        $expires = (int) get_user_meta($user->ID, '_ask_api_token_exp', true);
        if ($expires >= time() && ask_admin_token_user_allowed($user)) {
            wp_set_current_user($user->ID);
            return true;
        }
    }

    // Multi-session token list: look up the exact hash directly in usermeta (no arbitrary 20-user cap).
    global $wpdb;
    $user_ids = $wpdb->get_col($wpdb->prepare(
        "SELECT DISTINCT user_id FROM {$wpdb->usermeta} WHERE meta_key = '_ask_api_tokens' AND meta_value LIKE %s LIMIT 5",
        '%' . $wpdb->esc_like($hash) . '%'
    ));
    foreach ((array) $user_ids as $uid) {
        $u = get_user_by('id', (int) $uid);
        if (!$u) {
            continue;
        }
        $tokens = get_user_meta($u->ID, '_ask_api_tokens', true);
        if (is_array($tokens) && isset($tokens[$hash]) && (int) $tokens[$hash] >= time() && ask_admin_token_user_allowed($u)) {
            wp_set_current_user($u->ID);
            return true;
        }
    }

    return false;
}

function ask_admin_content_permission(WP_REST_Request $request): bool {
    return ask_admin_permission($request) && current_user_can('edit_others_posts');
}

function ask_admin_media_permission(WP_REST_Request $request): bool {
    return ask_admin_permission($request) && current_user_can('upload_files');
}

function ask_admin_manage_permission(WP_REST_Request $request): bool {
    return ask_admin_permission($request) && current_user_can('manage_options');
}

function ask_admin_login(WP_REST_Request $request): WP_REST_Response {
    $ip = ask_client_ip();
    $rate_key = 'ask_login_rate_' . md5($ip);
    $attempts = (int) get_transient($rate_key);
    if ($attempts >= 10) {
        return new WP_REST_Response(['error' => 'Terlalu banyak percobaan login. Coba lagi dalam 10 menit.'], 429);
    }

    $params = $request->get_json_params();
    $username = sanitize_text_field((string) ($params['username'] ?? ''));
    $password = (string) ($params['password'] ?? '');

    if ($username === '' || $password === '') {
        return new WP_REST_Response(['error' => 'Username/email dan kata sandi wajib diisi.'], 422);
    }

    $user_rate_key = 'ask_login_user_rate_' . md5(strtolower($username));
    $user_attempts = (int) get_transient($user_rate_key);
    if ($user_attempts >= 10) {
        return new WP_REST_Response(['error' => 'Terlalu banyak percobaan login untuk akun ini. Coba lagi dalam 15 menit.'], 429);
    }

    $user = wp_authenticate($username, $password);
    if (is_wp_error($user) || !ask_admin_token_user_allowed($user)) {
        set_transient($rate_key, $attempts + 1, 10 * MINUTE_IN_SECONDS);
        set_transient($user_rate_key, $user_attempts + 1, 15 * MINUTE_IN_SECONDS);
        return new WP_REST_Response(['error' => 'Kredensial tidak valid atau akun tidak memiliki akses admin.'], 401);
    }

    delete_transient($rate_key);
    delete_transient($user_rate_key);
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $exp = time() + DAY_IN_SECONDS;
    update_user_meta($user->ID, '_ask_api_token_hash', $hash);
    update_user_meta($user->ID, '_ask_api_token_exp', $exp);

    $existing_tokens = get_user_meta($user->ID, '_ask_api_tokens', true);
    if (!is_array($existing_tokens)) {
        $existing_tokens = [];
    }
    $now = time();
    $existing_tokens = array_filter($existing_tokens, fn($e) => (int) $e >= $now);
    $existing_tokens[$hash] = $exp;
    if (count($existing_tokens) > 5) {
        $existing_tokens = array_slice($existing_tokens, -5, 5, true);
    }
    update_user_meta($user->ID, '_ask_api_tokens', $existing_tokens);

    wp_set_current_user($user->ID);
    ask_log_activity('login', 'Masuk ke dashboard admin');
    $roles = (array) $user->roles;

    return new WP_REST_Response([
        'token' => $token,
        'user' => [
            'id' => $user->ID,
            'name' => $user->display_name,
            'email' => $user->user_email,
            'role' => (string) ($roles[0] ?? ''),
            'canManage' => user_can($user, 'manage_options'),
        ],
    ], 200);
}

function ask_admin_logout(WP_REST_Request $request): WP_REST_Response {
    $uid = get_current_user_id();
    if ($uid > 0) {
        $token = ask_extract_bearer_token($request);
        $hash = $token !== '' ? hash('sha256', $token) : '';

        $legacy_hash = (string) get_user_meta($uid, '_ask_api_token_hash', true);
        if ($hash === '' || hash_equals($legacy_hash, $hash)) {
            delete_user_meta($uid, '_ask_api_token_hash');
            delete_user_meta($uid, '_ask_api_token_exp');
        }

        $tokens = get_user_meta($uid, '_ask_api_tokens', true);
        if (is_array($tokens)) {
            $now = time();
            $tokens = array_filter($tokens, fn($exp) => (int) $exp >= $now);
            if ($hash !== '') {
                unset($tokens[$hash]);
            } else {
                $tokens = [];
            }
            if (empty($tokens)) {
                delete_user_meta($uid, '_ask_api_tokens');
            } else {
                update_user_meta($uid, '_ask_api_tokens', $tokens);
            }
        }
    }
    return new WP_REST_Response(['ok' => true], 200);
}

function ask_admin_me(): WP_REST_Response {
    $user = wp_get_current_user();
    $roles = (array) $user->roles;
    return new WP_REST_Response([
        'id' => $user->ID,
        'name' => $user->display_name,
        'email' => $user->user_email,
        'role' => (string) ($roles[0] ?? ''),
        'canManage' => current_user_can('manage_options'),
    ], 200);
}

function ask_admin_page_args(WP_REST_Request $request, int $default = 50): array {
    $page = max(1, (int) $request->get_param('page'));
    $per_page = min(100, max(1, (int) ($request->get_param('per_page') ?: $default)));
    return [$page, $per_page];
}

function ask_admin_paginated_response(array $items, WP_Query $query, int $page): WP_REST_Response {
    $response = new WP_REST_Response([
        'items' => $items,
        'total' => (int) $query->found_posts,
        'page' => $page,
        'totalPages' => max(1, (int) $query->max_num_pages),
    ], 200);
    $response->header('Cache-Control', 'no-store');
    return $response;
}

function ask_is_trashed_post(?WP_Post $post): bool {
    return !$post || in_array($post->post_status, ['trash', 'auto-draft', 'inherit'], true);
}

function ask_admin_get_properties(WP_REST_Request $request): WP_REST_Response {
    [$page, $per_page] = ask_admin_page_args($request, 100);
    $query = new WP_Query([
        'post_type' => 'properti',
        'post_status' => ['publish', 'draft'],
        'posts_per_page' => $per_page,
        'paged' => $page,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);
    return ask_admin_paginated_response(array_map('ask_format_property', $query->posts), $query, $page);
}

function ask_admin_get_property(WP_REST_Request $request): WP_REST_Response {
    $post = get_post((int) $request->get_param('id'));
    if (!$post || $post->post_type !== 'properti' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'Properti tidak ditemukan.'], 404);
    }
    return new WP_REST_Response(ask_format_property($post), 200);
}

function ask_save_property_from_json(int $post_id, array $p, bool $is_update = false): void {
    if (!$is_update || array_key_exists('tujuan', $p)) {
        $tujuan = in_array(($p['tujuan'] ?? 'jual'), ['jual', 'sewa'], true) ? $p['tujuan'] : 'jual';
        update_post_meta($post_id, '_ask_tujuan', $tujuan);
    }
    if (!$is_update || array_key_exists('periodeSewa', $p)) {
        $periode_sewa = in_array(($p['periodeSewa'] ?? 'tahun'), ['tahun', 'bulan'], true) ? $p['periodeSewa'] : 'tahun';
        update_post_meta($post_id, '_ask_periode_sewa', $periode_sewa);
    }
    if (!$is_update || array_key_exists('status', $p)) {
        $status = in_array(($p['status'] ?? 'tersedia'), ['tersedia', 'siap_huni', 'terjual', 'tersewa'], true) ? $p['status'] : 'tersedia';
        update_post_meta($post_id, '_ask_status', $status);
    }
    if (!$is_update || array_key_exists('tipe', $p)) {
        update_post_meta($post_id, '_ask_tipe', sanitize_text_field((string) ($p['tipe'] ?? 'rumah_primary')));
    }
    if (!$is_update || array_key_exists('lokasi', $p)) {
        update_post_meta($post_id, '_ask_lokasi', sanitize_text_field((string) ($p['lokasi'] ?? '')));
    }
    if (!$is_update || array_key_exists('garasi', $p)) {
        update_post_meta($post_id, '_ask_garasi', sanitize_text_field((string) ($p['garasi'] ?? '')));
    }
    if (!$is_update || array_key_exists('kondisi', $p)) {
        update_post_meta($post_id, '_ask_kondisi', sanitize_textarea_field((string) ($p['kondisi'] ?? '')));
    }
    if (!$is_update || array_key_exists('legalitasTerverifikasi', $p)) {
        update_post_meta($post_id, '_ask_legalitas_terverifikasi', sanitize_text_field((string) ($p['legalitasTerverifikasi'] ?? '')));
    }
    if (!$is_update || array_key_exists('petaEmbedUrl', $p)) {
        update_post_meta($post_id, '_ask_peta_embed_url', ask_sanitize_maps_embed_url((string) ($p['petaEmbedUrl'] ?? '')));
    }
    if (!$is_update || array_key_exists('unggulan', $p)) {
        update_post_meta($post_id, '_ask_unggulan', !empty($p['unggulan']));
    }
    if (array_key_exists('enableKpr', $p)) {
        update_post_meta($post_id, '_ask_enable_kpr', !empty($p['enableKpr']) ? '1' : '0');
    }
    if (array_key_exists('brochureUrl', $p)) {
        update_post_meta($post_id, '_ask_brochure_url', esc_url_raw((string) $p['brochureUrl'], ['http', 'https']));
    }
    if (array_key_exists('whatsappNumber', $p)) {
        update_post_meta($post_id, '_ask_whatsapp_number', preg_replace('/[^0-9]/', '', (string) $p['whatsappNumber']));
    }

    if (isset($p['fasilitas']) && is_array($p['fasilitas'])) {
        update_post_meta($post_id, '_ask_fasilitas', sanitize_textarea_field(implode("\n", $p['fasilitas'])));
    }
    if (isset($p['fasilitasSekitar']) && is_array($p['fasilitasSekitar'])) {
        update_post_meta($post_id, '_ask_fasilitas_sekitar', sanitize_textarea_field(implode("\n", $p['fasilitasSekitar'])));
    }
    if (isset($p['imageUrls']) && is_array($p['imageUrls'])) {
        $clean_urls = [];
        foreach ($p['imageUrls'] as $raw_url) {
            $u = esc_url_raw(trim((string) $raw_url), ['http', 'https']);
            if ($u !== '') {
                $clean_urls[] = $u;
            }
        }
        $clean_urls = array_values(array_unique($clean_urls));
        if (!empty($clean_urls)) {
            update_post_meta($post_id, '_ask_image_urls', implode("\n", $clean_urls));
        } else {
            delete_post_meta($post_id, '_ask_image_urls');
        }
    }

    $ints = [
        'harga' => '_ask_harga',
        'luasTanah' => '_ask_luas_tanah',
        'luasBangunan' => '_ask_luas_bangunan',
        'kamarTidur' => '_ask_kamar_tidur',
        'kamarMandi' => '_ask_kamar_mandi',
    ];
    foreach ($ints as $json_key => $meta_key) {
        if ($is_update && !array_key_exists($json_key, $p)) {
            continue;
        }
        if (isset($p[$json_key]) && $p[$json_key] !== '' && $p[$json_key] !== null) {
            update_post_meta($post_id, $meta_key, absint($p[$json_key]));
        } else {
            delete_post_meta($post_id, $meta_key);
        }
    }
}

function ask_admin_create_property(WP_REST_Request $request): WP_REST_Response {
    $p = $request->get_json_params();
    if (!is_array($p) || empty(trim((string) ($p['title'] ?? '')))) {
        return new WP_REST_Response(['error' => 'Nama properti wajib diisi.'], 422);
    }

    $post_id = wp_insert_post([
        'post_type' => 'properti',
        'post_status' => 'publish',
        'post_title' => sanitize_text_field((string) $p['title']),
        'post_content' => wp_kses_post((string) ($p['description'] ?? '')),
    ], true);

    if (is_wp_error($post_id)) {
        return new WP_REST_Response(['error' => 'Gagal membuat properti.'], 500);
    }

    ask_save_property_from_json($post_id, $p);
    ask_invalidate_property_facets_cache();
    ask_log_activity('property.create', sanitize_text_field((string) $p['title']));
    return new WP_REST_Response(ask_format_property(get_post($post_id)), 201);
}

function ask_admin_update_property(WP_REST_Request $request): WP_REST_Response {
    $post_id = (int) $request->get_param('id');
    $post = get_post($post_id);
    if (!$post || $post->post_type !== 'properti' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'Properti tidak ditemukan.'], 404);
    }

    $p = $request->get_json_params();
    if (!is_array($p)) {
        return new WP_REST_Response(['error' => 'Payload tidak valid.'], 400);
    }

    if (isset($p['title']) || isset($p['description'])) {
        wp_update_post([
            'ID' => $post_id,
            'post_title' => isset($p['title']) ? sanitize_text_field((string) $p['title']) : $post->post_title,
            'post_content' => isset($p['description']) ? wp_kses_post((string) $p['description']) : $post->post_content,
        ]);
    }

    ask_save_property_from_json($post_id, $p, true);
    ask_invalidate_property_facets_cache();
    ask_log_activity('property.update', get_post($post_id)->post_title);
    return new WP_REST_Response(ask_format_property(get_post($post_id)), 200);
}

function ask_admin_delete_property(WP_REST_Request $request): WP_REST_Response {
    $post_id = (int) $request->get_param('id');
    $post = get_post($post_id);
    if (!$post || $post->post_type !== 'properti' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'Properti tidak ditemukan.'], 404);
    }
    wp_trash_post($post_id);
    ask_invalidate_property_facets_cache();
    ask_log_activity('property.delete', $post->post_title);
    return new WP_REST_Response(['ok' => true, 'id' => $post_id], 200);
}

function ask_admin_get_inquiries(WP_REST_Request $request): WP_REST_Response {
    [$page, $per_page] = ask_admin_page_args($request, 100);
    $query = new WP_Query([
        'post_type' => 'ask_inquiry',
        'post_status' => ['private', 'publish'],
        'posts_per_page' => $per_page,
        'paged' => $page,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);

    $items = array_map(function (WP_Post $p) {
        $status = (string) (get_post_meta($p->ID, '_ask_lead_status', true) ?: 'baru');
        return [
            'id' => $p->ID,
            'title' => $p->post_title,
            'content' => $p->post_content,
            'status' => $status,
            'createdAt' => get_the_date('c', $p),
        ];
    }, $query->posts);

    return ask_admin_paginated_response($items, $query, $page);
}

function ask_admin_get_stats(): WP_REST_Response {
    global $wpdb;
    $prop_counts = wp_count_posts('properti');
    $article_counts = wp_count_posts('post');
    $faq_counts = wp_count_posts('ask_faq');
    $featured = (int) $wpdb->get_var(
        "SELECT COUNT(DISTINCT p.ID) FROM {$wpdb->posts} p
         INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_ask_unggulan'
         WHERE p.post_type = 'properti' AND p.post_status IN ('publish','draft') AND m.meta_value = '1'"
    );
    $portfolio_value = (int) $wpdb->get_var(
        "SELECT COALESCE(SUM(CAST(m.meta_value AS UNSIGNED)), 0) FROM {$wpdb->posts} p
         INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_ask_harga'
         WHERE p.post_type = 'properti' AND p.post_status IN ('publish','draft') AND m.meta_value <> ''"
    );
    $can_manage = current_user_can('manage_options');
    $inquiries = null;
    $new_inquiries = null;
    if ($can_manage) {
        $inquiries = (int) $wpdb->get_var(
            "SELECT COUNT(p.ID) FROM {$wpdb->posts} p
             WHERE p.post_type = 'ask_inquiry' AND p.post_status IN ('private','publish')"
        );
        $new_inquiries = (int) $wpdb->get_var(
            "SELECT COUNT(p.ID) FROM {$wpdb->posts} p
             LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_ask_lead_status'
             WHERE p.post_type = 'ask_inquiry' AND p.post_status IN ('private','publish')
               AND (m.meta_value IS NULL OR m.meta_value = '' OR m.meta_value = 'baru')"
        );
    }

    $response = new WP_REST_Response([
        'properties' => (int) ($prop_counts->publish ?? 0) + (int) ($prop_counts->draft ?? 0),
        'featured' => $featured,
        'portfolioValue' => $portfolio_value,
        'inquiries' => $inquiries,
        'newInquiries' => $new_inquiries,
        'articles' => (int) ($article_counts->publish ?? 0),
        'faqs' => (int) ($faq_counts->publish ?? 0),
    ], 200);
    $response->header('Cache-Control', 'no-store');
    return $response;
}

function ask_admin_update_inquiry(WP_REST_Request $request): WP_REST_Response {
    $post_id = (int) $request->get_param('id');
    $post = get_post($post_id);
    if (!$post || $post->post_type !== 'ask_inquiry' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'Permintaan tidak ditemukan.'], 404);
    }
    $p = $request->get_json_params();
    $status = sanitize_text_field((string) ($p['status'] ?? 'baru'));
    if (!in_array($status, ['baru', 'dihubungi', 'terjadwal', 'selesai'], true)) {
        return new WP_REST_Response(['error' => 'Status tidak valid.'], 422);
    }
    update_post_meta($post_id, '_ask_lead_status', $status);
    ask_log_activity('inquiry.update', $post->post_title . ' → ' . $status);
    return new WP_REST_Response(['ok' => true, 'id' => $post_id, 'status' => $status], 200);
}

function ask_sanitize_testimonial_avatar(string $value): string {
    $v = trim($value);
    if ($v === '') {
        return '';
    }
    if (str_starts_with($v, '/images/')) {
        return sanitize_text_field($v);
    }
    return esc_url_raw($v, ['http', 'https']);
}

function ask_get_site_content(): array {
    $saved = get_option('ask_site_content', []);
    if (!is_array($saved)) {
        $saved = [];
    }
    $testimonials = [];
    if (!empty($saved['testimonials']) && is_array($saved['testimonials'])) {
        foreach ($saved['testimonials'] as $t) {
            if (!is_array($t)) {
                continue;
            }
            $name = sanitize_text_field((string) ($t['name'] ?? ''));
            $quote = sanitize_textarea_field((string) ($t['quote'] ?? ''));
            if ($name !== '' && $quote !== '') {
                $testimonials[] = [
                    'name' => $name,
                    'role' => sanitize_text_field((string) ($t['role'] ?? '')),
                    'quote' => $quote,
                    'avatarUrl' => ask_sanitize_testimonial_avatar((string) ($t['avatarUrl'] ?? '')),
                    'rating' => max(1, min(5, (int) ($t['rating'] ?? 5))),
                    'propertyImageUrl' => ask_sanitize_testimonial_avatar((string) ($t['propertyImageUrl'] ?? '')),
                    'propertyLabel' => sanitize_text_field((string) ($t['propertyLabel'] ?? '')),
                    'propertyTitle' => sanitize_text_field((string) ($t['propertyTitle'] ?? '')),
                    'propertySlug' => sanitize_title((string) ($t['propertySlug'] ?? '')),
                ];
            }
        }
    }

    return [
        'heroEyebrow' => (string) ($saved['heroEyebrow'] ?? 'Amanah Selaras Karya • Broker Properti'),
        'heroHeadline' => (string) ($saved['heroHeadline'] ?? 'Temukan properti tepat dengan transaksi amanah'),
        'heroSubtitle' => (string) ($saved['heroSubtitle'] ?? 'Layanan jual, beli, sewa, dan perantara rumah tinggal, tanah kavling, ruko, apartemen, hingga properti komersial untuk keluarga maupun pelaku usaha.'),
        'heroCtaPrimary' => (string) ($saved['heroCtaPrimary'] ?? 'Cari Properti'),
        'heroCtaSecondary' => (string) ($saved['heroCtaSecondary'] ?? 'Titip Jual / Sewa Properti'),
        'heroImageUrl' => (string) ($saved['heroImageUrl'] ?? '/images/ask-hero.jpg'),
        'featuredPropertyId' => (string) ($saved['featuredPropertyId'] ?? ''),
        'aboutIntro' => (string) ($saved['aboutIntro'] ?? 'Amanah Selaras Karya adalah perusahaan jasa jual, beli, sewa, dan perantara (broker) properti untuk klien individu maupun pelaku usaha.'),
        'vision' => (string) ($saved['vision'] ?? 'Menjadi mitra perantara properti yang dipercaya melalui proses transaksi yang amanah, transparan, dan terstruktur.'),
        'aboutImageUrl' => (string) ($saved['aboutImageUrl'] ?? '/images/ask-house-cluster.jpg'),
        'testimonials' => $testimonials,
        'footerDescription' => (string) ($saved['footerDescription'] ?? 'Jasa jual, beli, sewa, dan perantara properti dengan informasi transparan serta pendampingan transaksi dan legalitas.'),
        'copyrightText' => (string) ($saved['copyrightText'] ?? 'Amanah Selaras Karya. Hak Cipta Dilindungi.'),
    ];
}

function ask_admin_get_content(): WP_REST_Response {
    return new WP_REST_Response(ask_get_site_content(), 200);
}

function ask_admin_update_content(WP_REST_Request $request): WP_REST_Response {
    $p = $request->get_json_params();
    if (!is_array($p)) {
        return new WP_REST_Response(['error' => 'Payload tidak valid.'], 400);
    }

    $sanitize_media_path = function (string $val, string $fallback): string {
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

    $testimonials = [];
    if (!empty($p['testimonials']) && is_array($p['testimonials'])) {
        foreach (array_slice($p['testimonials'], 0, 12) as $t) {
            if (!is_array($t)) {
                continue;
            }
            $name = sanitize_text_field((string) ($t['name'] ?? ''));
            $quote = sanitize_textarea_field((string) ($t['quote'] ?? ''));
            if ($name !== '' && $quote !== '') {
                $testimonials[] = [
                    'name' => $name,
                    'role' => sanitize_text_field((string) ($t['role'] ?? '')),
                    'quote' => $quote,
                    'avatarUrl' => ask_sanitize_testimonial_avatar((string) ($t['avatarUrl'] ?? '')),
                    'rating' => max(1, min(5, (int) ($t['rating'] ?? 5))),
                    'propertyImageUrl' => ask_sanitize_testimonial_avatar((string) ($t['propertyImageUrl'] ?? '')),
                    'propertyLabel' => sanitize_text_field((string) ($t['propertyLabel'] ?? '')),
                    'propertyTitle' => sanitize_text_field((string) ($t['propertyTitle'] ?? '')),
                    'propertySlug' => sanitize_title((string) ($t['propertySlug'] ?? '')),
                ];
            }
        }
    }

    $clean = [
        'heroEyebrow' => sanitize_text_field((string) ($p['heroEyebrow'] ?? '')),
        'heroHeadline' => sanitize_text_field((string) ($p['heroHeadline'] ?? '')),
        'heroSubtitle' => sanitize_textarea_field((string) ($p['heroSubtitle'] ?? '')),
        'heroCtaPrimary' => sanitize_text_field((string) ($p['heroCtaPrimary'] ?? 'Cari Properti')),
        'heroCtaSecondary' => sanitize_text_field((string) ($p['heroCtaSecondary'] ?? 'Titip Jual / Sewa Properti')),
        'heroImageUrl' => $sanitize_media_path((string) ($p['heroImageUrl'] ?? ''), '/images/ask-hero.jpg'),
        'featuredPropertyId' => sanitize_text_field((string) ($p['featuredPropertyId'] ?? '')),
        'aboutIntro' => sanitize_textarea_field((string) ($p['aboutIntro'] ?? '')),
        'vision' => sanitize_textarea_field((string) ($p['vision'] ?? '')),
        'aboutImageUrl' => $sanitize_media_path((string) ($p['aboutImageUrl'] ?? ''), '/images/ask-house-cluster.jpg'),
        'testimonials' => $testimonials,
        'footerDescription' => sanitize_textarea_field((string) ($p['footerDescription'] ?? '')),
        'copyrightText' => sanitize_text_field((string) ($p['copyrightText'] ?? '')),
    ];
    update_option('ask_site_content', $clean);
    ask_log_activity('content.update', 'Memperbarui konten halaman utama');
    return new WP_REST_Response($clean, 200);
}

function ask_admin_update_settings(WP_REST_Request $request): WP_REST_Response {
    $p = $request->get_json_params();
    if (!is_array($p)) {
        return new WP_REST_Response(['error' => 'Payload tidak valid.'], 400);
    }
    $existing = ask_get_business_settings();
    $updated = [
        'whatsapp_number' => preg_replace('/[^0-9]/', '', (string) ($p['whatsappNumber'] ?? $existing['whatsapp_number'])),
        'whatsapp_default_message' => sanitize_textarea_field((string) ($p['whatsappDefaultMessage'] ?? $existing['whatsapp_default_message'])),
        'email' => sanitize_email((string) ($p['email'] ?? $existing['email'])),
        'address' => sanitize_textarea_field((string) ($p['address'] ?? $existing['address'])),
        'office_hours' => sanitize_text_field((string) ($p['officeHours'] ?? $existing['office_hours'])),
        'frontend_origin' => $existing['frontend_origin'],
        'privacy_notice' => sanitize_textarea_field((string) ($p['privacyNotice'] ?? $existing['privacy_notice'])),
        'instagram_url' => esc_url_raw((string) ($p['instagramUrl'] ?? ($existing['instagram_url'] ?? '')), ['http', 'https']),
        'facebook_url' => esc_url_raw((string) ($p['facebookUrl'] ?? ($existing['facebook_url'] ?? '')), ['http', 'https']),
        'youtube_url' => esc_url_raw((string) ($p['youtubeUrl'] ?? ($existing['youtube_url'] ?? '')), ['http', 'https']),
        'logo_url' => esc_url_raw((string) ($p['logoUrl'] ?? ($existing['logo_url'] ?? '')), ['http', 'https']),
    ];
    update_option('ask_business_settings', $updated);
    ask_log_activity('settings.update', 'Memperbarui pengaturan kontak & identitas');
    return new WP_REST_Response(ask_rest_get_settings()->get_data(), 200);
}

function ask_admin_upload_media(WP_REST_Request $request): WP_REST_Response {
    if (empty($_FILES['file'])) {
        return new WP_REST_Response(['error' => 'File foto belum dipilih.'], 400);
    }

    $file = $_FILES['file'];
    $err_code = isset($file['error']) ? (int) $file['error'] : UPLOAD_ERR_NO_FILE;
    if ($err_code !== UPLOAD_ERR_OK) {
        $msg = in_array($err_code, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)
            ? 'Ukuran file melebihi batas unggah server.'
            : 'Unggahan file gagal. Silakan coba lagi.';
        return new WP_REST_Response(['error' => $msg], 400);
    }
    if (!empty($file['size']) && (int) $file['size'] > 10 * 1024 * 1024) {
        return new WP_REST_Response(['error' => 'Ukuran file maksimal 10 MB.'], 422);
    }

    $allowed_mimes = [
        'jpg|jpeg|jpe' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'pdf' => 'application/pdf',
    ];
    $allowed = array_values($allowed_mimes);
    $checked = wp_check_filetype_and_ext($file['tmp_name'], $file['name'], $allowed_mimes);
    if (empty($checked['type']) || !in_array($checked['type'], $allowed, true)) {
        return new WP_REST_Response(['error' => 'Format file harus JPG, PNG, WebP, atau PDF.'], 422);
    }

    if ($checked['type'] === 'application/pdf') {
        $head = @file_get_contents($file['tmp_name'], false, null, 0, 5);
        if ($head !== '%PDF-') {
            return new WP_REST_Response(['error' => 'File PDF tidak valid.'], 422);
        }
    } else {
        $img_mime = wp_get_image_mime($file['tmp_name']);
        if (!$img_mime || !in_array($img_mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return new WP_REST_Response(['error' => 'File gambar tidak valid.'], 422);
        }
    }

    require_once ABSPATH . 'wp-admin/includes/image.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';

    $attachment_id = media_handle_upload('file', 0, [], [
        'test_form' => false,
        'mimes' => $allowed_mimes,
    ]);
    if (is_wp_error($attachment_id)) {
        return new WP_REST_Response(['error' => $attachment_id->get_error_message()], 500);
    }

    $url = wp_get_attachment_url($attachment_id);
    ask_log_activity('media.upload', (string) ($file['name'] ?? ''));
    return new WP_REST_Response([
        'id' => $attachment_id,
        'url' => $url,
    ], 201);
}

function ask_admin_get_faqs(WP_REST_Request $request): WP_REST_Response {
    [$page, $per_page] = ask_admin_page_args($request, 100);
    $query = new WP_Query([
        'post_type' => 'ask_faq',
        'post_status' => ['publish', 'draft'],
        'posts_per_page' => $per_page,
        'paged' => $page,
        'orderby' => 'menu_order',
        'order' => 'ASC',
    ]);
    $items = array_map(fn(WP_Post $p) => [
        'id' => $p->ID,
        'question' => html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8'),
        'answer' => wp_strip_all_tags($p->post_content),
        'category' => (string) (get_post_meta($p->ID, '_ask_faq_category', true) ?: 'Umum'),
    ], $query->posts);
    return ask_admin_paginated_response($items, $query, $page);
}

function ask_admin_create_faq(WP_REST_Request $request): WP_REST_Response {
    $p = $request->get_json_params();
    $q = sanitize_text_field((string) ($p['question'] ?? ''));
    $a = sanitize_textarea_field((string) ($p['answer'] ?? ''));
    $cat = sanitize_text_field((string) ($p['category'] ?? 'Alur Transaksi'));

    if ($q === '' || $a === '') {
        return new WP_REST_Response(['error' => 'Pertanyaan dan jawaban wajib diisi.'], 422);
    }

    $post_id = wp_insert_post([
        'post_type' => 'ask_faq',
        'post_status' => 'publish',
        'post_title' => $q,
        'post_content' => $a,
    ], true);

    if (is_wp_error($post_id)) {
        return new WP_REST_Response(['error' => 'Gagal menyimpan FAQ.'], 500);
    }

    update_post_meta($post_id, '_ask_faq_category', $cat ?: 'Umum');
    ask_log_activity('faq.create', $q);
    return new WP_REST_Response([
        'id' => $post_id,
        'question' => $q,
        'answer' => $a,
        'category' => $cat ?: 'Umum',
    ], 201);
}

function ask_admin_delete_faq(WP_REST_Request $request): WP_REST_Response {
    $post_id = (int) $request->get_param('id');
    $post = get_post($post_id);
    if (!$post || $post->post_type !== 'ask_faq' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'FAQ tidak ditemukan.'], 404);
    }
    wp_trash_post($post_id);
    ask_invalidate_property_facets_cache();
    ask_log_activity('faq.delete', $post->post_title);
    return new WP_REST_Response(['ok' => true, 'id' => $post_id], 200);
}

function ask_admin_get_articles(WP_REST_Request $request): WP_REST_Response {
    [$page, $per_page] = ask_admin_page_args($request, 50);
    $query = new WP_Query([
        'post_type' => 'post',
        'post_status' => ['publish', 'draft'],
        'posts_per_page' => $per_page,
        'paged' => $page,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);
    return ask_admin_paginated_response(array_map('ask_format_article', $query->posts), $query, $page);
}

function ask_admin_create_article(WP_REST_Request $request): WP_REST_Response {
    $p = $request->get_json_params();
    $title = sanitize_text_field((string) ($p['title'] ?? ''));
    $content = wp_kses_post((string) ($p['content'] ?? ''));
    $excerpt = sanitize_textarea_field((string) ($p['excerpt'] ?? ''));
    $category = sanitize_text_field((string) ($p['category'] ?? 'Tips Membeli'));
    $cover_url = esc_url_raw((string) ($p['coverUrl'] ?? ''), ['http', 'https']);

    if ($title === '' || trim(wp_strip_all_tags($content)) === '') {
        return new WP_REST_Response(['error' => 'Judul dan isi artikel wajib diisi.'], 422);
    }

    $post_id = wp_insert_post([
        'post_type' => 'post',
        'post_status' => 'publish',
        'post_title' => $title,
        'post_excerpt' => $excerpt,
        'post_content' => $content,
    ], true);

    if (is_wp_error($post_id)) {
        return new WP_REST_Response(['error' => 'Gagal menyimpan artikel.'], 500);
    }

    update_post_meta($post_id, '_ask_article_category', $category ?: 'Panduan Properti');
    if ($cover_url !== '') {
        update_post_meta($post_id, '_ask_article_cover_url', $cover_url);
    }

    ask_log_activity('article.create', $title);
    return new WP_REST_Response(ask_format_article(get_post($post_id)), 201);
}

function ask_admin_update_article(WP_REST_Request $request): WP_REST_Response {
    $post_id = (int) $request->get_param('id');
    $post = get_post($post_id);
    if (!$post || $post->post_type !== 'post' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'Artikel tidak ditemukan.'], 404);
    }

    $p = $request->get_json_params();
    if (!is_array($p)) {
        return new WP_REST_Response(['error' => 'Payload tidak valid.'], 400);
    }

    wp_update_post([
        'ID' => $post_id,
        'post_title' => isset($p['title']) ? sanitize_text_field((string) $p['title']) : $post->post_title,
        'post_excerpt' => isset($p['excerpt']) ? sanitize_textarea_field((string) $p['excerpt']) : $post->post_excerpt,
        'post_content' => isset($p['content']) ? wp_kses_post((string) $p['content']) : $post->post_content,
    ]);

    if (isset($p['category'])) {
        update_post_meta($post_id, '_ask_article_category', sanitize_text_field((string) $p['category']));
    }
    if (array_key_exists('coverUrl', $p)) {
        $cover_url = esc_url_raw((string) $p['coverUrl'], ['http', 'https']);
        if ($cover_url !== '') {
            update_post_meta($post_id, '_ask_article_cover_url', $cover_url);
        } else {
            delete_post_meta($post_id, '_ask_article_cover_url');
        }
    }

    ask_log_activity('article.update', get_post($post_id)->post_title);
    return new WP_REST_Response(ask_format_article(get_post($post_id)), 200);
}

function ask_admin_delete_article(WP_REST_Request $request): WP_REST_Response {
    $post_id = (int) $request->get_param('id');
    $post = get_post($post_id);
    if (!$post || $post->post_type !== 'post' || ask_is_trashed_post($post)) {
        return new WP_REST_Response(['error' => 'Artikel tidak ditemukan.'], 404);
    }
    wp_trash_post($post_id);
    ask_invalidate_property_facets_cache();
    ask_log_activity('article.delete', $post->post_title);
    return new WP_REST_Response(['ok' => true, 'id' => $post_id], 200);
}

function ask_log_activity(string $action, string $detail = ''): void {
    $user = wp_get_current_user();
    $log = get_option('ask_admin_activity_log', []);
    if (!is_array($log)) {
        $log = [];
    }
    array_unshift($log, [
        'action' => $action,
        'detail' => sanitize_text_field($detail),
        'user' => $user->exists() ? ($user->display_name ?: $user->user_login) : 'Sistem',
        'login' => $user->exists() ? $user->user_login : '',
        'at' => gmdate('c'),
    ]);
    if (count($log) > 200) {
        $log = array_slice($log, 0, 200);
    }
    update_option('ask_admin_activity_log', $log, false);
}

function ask_revoke_all_api_tokens(int $user_id): void {
    delete_user_meta($user_id, '_ask_api_tokens');
    delete_user_meta($user_id, '_ask_api_token_hash');
    delete_user_meta($user_id, '_ask_api_token_exp');
}

add_action('after_password_reset', function (WP_User $user): void {
    ask_revoke_all_api_tokens($user->ID);
});

add_action('profile_update', function (int $user_id, WP_User $old_user_data, array $userdata = []): void {
    $new_user = get_user_by('id', $user_id);
    if ($new_user && $old_user_data->user_pass !== $new_user->user_pass) {
        ask_revoke_all_api_tokens($user_id);
    }
}, 10, 3);

function ask_admin_change_password(WP_REST_Request $request): WP_REST_Response {
    $user = wp_get_current_user();
    if (!$user->exists()) {
        return new WP_REST_Response(['error' => 'Sesi tidak valid.'], 401);
    }
    $pw_rate_key = 'ask_pw_change_rate_' . $user->ID;
    $pw_attempts = (int) get_transient($pw_rate_key);
    if ($pw_attempts >= 5) {
        return new WP_REST_Response(['error' => 'Terlalu banyak percobaan ubah kata sandi. Coba lagi dalam 15 menit.'], 429);
    }
    $p = $request->get_json_params();
    $current = (string) ($p['currentPassword'] ?? '');
    $new = (string) ($p['newPassword'] ?? '');
    if ($current === '' || $new === '') {
        return new WP_REST_Response(['error' => 'Kata sandi saat ini dan kata sandi baru wajib diisi.'], 422);
    }
    if (!wp_check_password($current, $user->user_pass, $user->ID)) {
        set_transient($pw_rate_key, $pw_attempts + 1, 15 * MINUTE_IN_SECONDS);
        return new WP_REST_Response(['error' => 'Kata sandi saat ini salah.'], 422);
    }
    delete_transient($pw_rate_key);
    if (strlen($new) < 8) {
        return new WP_REST_Response(['error' => 'Kata sandi baru minimal 8 karakter.'], 422);
    }
    if ($new === $current) {
        return new WP_REST_Response(['error' => 'Kata sandi baru harus berbeda dari kata sandi saat ini.'], 422);
    }

    wp_set_password($new, $user->ID);

    // Revoke other sessions; keep the current bearer token active.
    $token = ask_extract_bearer_token($request);
    $hash = $token !== '' ? hash('sha256', $token) : '';
    $tokens = get_user_meta($user->ID, '_ask_api_tokens', true);
    if (is_array($tokens)) {
        if ($hash !== '' && isset($tokens[$hash])) {
            update_user_meta($user->ID, '_ask_api_tokens', [$hash => $tokens[$hash]]);
        } else {
            delete_user_meta($user->ID, '_ask_api_tokens');
        }
    }
    $legacy = (string) get_user_meta($user->ID, '_ask_api_token_hash', true);
    if ($hash === '' || !hash_equals($legacy, $hash)) {
        delete_user_meta($user->ID, '_ask_api_token_hash');
        delete_user_meta($user->ID, '_ask_api_token_exp');
    }

    ask_log_activity('password.change', 'Mengubah kata sandi akun');
    return new WP_REST_Response(['ok' => true], 200);
}

function ask_trash_post_types(): array {
    return [
        'properti' => 'properti',
        'artikel' => 'post',
        'faq' => 'ask_faq',
    ];
}

function ask_trash_action_prefix(string $type): string {
    if ($type === 'properti') {
        return 'property';
    }
    return $type === 'artikel' ? 'article' : 'faq';
}

function ask_admin_get_trash(WP_REST_Request $request): WP_REST_Response {
    [$page, $per_page] = ask_admin_page_args($request, 100);
    $type_map = ask_trash_post_types();
    $query = new WP_Query([
        'post_type' => array_values($type_map),
        'post_status' => 'trash',
        'posts_per_page' => $per_page,
        'paged' => $page,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);
    $by_post_type = array_flip($type_map);
    $items = array_map(function (WP_Post $post) use ($by_post_type) {
        $ts = (int) get_post_meta($post->ID, '_wp_trash_meta_time', true);
        return [
            'id' => $post->ID,
            'type' => (string) ($by_post_type[$post->post_type] ?? $post->post_type),
            'title' => $post->post_title,
            'trashedAt' => $ts > 0 ? gmdate('c', $ts) : '',
        ];
    }, $query->posts);
    return ask_admin_paginated_response($items, $query, $page);
}

function ask_resolve_trash_post(WP_REST_Request $request): array {
    $p = $request->get_json_params();
    $type = sanitize_key((string) ($p['type'] ?? ''));
    $id = (int) ($p['id'] ?? 0);
    $map = ask_trash_post_types();
    if (!isset($map[$type]) || $id <= 0) {
        return [null, null, new WP_REST_Response(['error' => 'Jenis atau ID tidak valid.'], 422)];
    }
    $post = get_post($id);
    if (!$post || $post->post_type !== $map[$type] || $post->post_status !== 'trash') {
        return [null, null, new WP_REST_Response(['error' => 'Data tidak ditemukan di tempat sampah.'], 404)];
    }
    return [$post, $type, null];
}

function ask_admin_restore_trash(WP_REST_Request $request): WP_REST_Response {
    [$post, $type, $err] = ask_resolve_trash_post($request);
    if ($err) {
        return $err;
    }
    // Keep the status the post had before trashing (publish stays publish, draft stays draft).
    add_filter('wp_untrash_post_status', 'wp_untrash_post_set_previous_status', 10, 3);
    $restored = wp_untrash_post($post->ID);
    remove_filter('wp_untrash_post_status', 'wp_untrash_post_set_previous_status', 10);
    if (!$restored) {
        return new WP_REST_Response(['error' => 'Gagal memulihkan data.'], 500);
    }
    ask_invalidate_property_facets_cache();
    ask_log_activity(ask_trash_action_prefix($type) . '.restore', $post->post_title);
    return new WP_REST_Response(['ok' => true, 'id' => $post->ID], 200);
}

function ask_admin_delete_trash(WP_REST_Request $request): WP_REST_Response {
    [$post, $type, $err] = ask_resolve_trash_post($request);
    if ($err) {
        return $err;
    }
    if (!wp_delete_post($post->ID, true)) {
        return new WP_REST_Response(['error' => 'Gagal menghapus permanen.'], 500);
    }
    ask_invalidate_property_facets_cache();
    ask_log_activity(ask_trash_action_prefix($type) . '.force_delete', $post->post_title);
    return new WP_REST_Response(['ok' => true, 'id' => $post->ID], 200);
}

function ask_admin_get_activity(): WP_REST_Response {
    $log = get_option('ask_admin_activity_log', []);
    return new WP_REST_Response(['items' => is_array($log) ? $log : []], 200);
}

function ask_allowed_admin_roles(): array {
    return ['administrator', 'editor'];
}

function ask_format_admin_user(WP_User $user): array {
    $roles = (array) $user->roles;
    return [
        'id' => $user->ID,
        'name' => $user->display_name,
        'email' => $user->user_email,
        'login' => $user->user_login,
        'role' => (string) ($roles[0] ?? ''),
        'isSelf' => get_current_user_id() === $user->ID,
    ];
}

function ask_admin_get_users(): WP_REST_Response {
    $items = [];
    foreach (get_users(['orderby' => 'display_name', 'order' => 'ASC']) as $u) {
        if (ask_admin_token_user_allowed($u)) {
            $items[] = ask_format_admin_user($u);
        }
    }
    return new WP_REST_Response(['items' => $items, 'roles' => ask_allowed_admin_roles()], 200);
}

function ask_admin_create_user(WP_REST_Request $request): WP_REST_Response {
    $p = $request->get_json_params();
    $name = sanitize_text_field((string) ($p['name'] ?? ''));
    $email = sanitize_email((string) ($p['email'] ?? ''));
    $password = (string) ($p['password'] ?? '');
    $role = sanitize_key((string) ($p['role'] ?? 'editor'));
    if ($name === '' || !is_email($email) || strlen($password) < 8 || !in_array($role, ask_allowed_admin_roles(), true)) {
        return new WP_REST_Response(['error' => 'Nama, email valid, peran, dan kata sandi minimal 8 karakter wajib diisi.'], 422);
    }
    if (email_exists($email)) {
        return new WP_REST_Response(['error' => 'Email sudah terdaftar.'], 422);
    }

    $base = sanitize_user(strtolower((string) strtok($email, '@')), true);
    if ($base === '') {
        $base = 'user';
    }
    $username = $base;
    $i = 1;
    while (username_exists($username)) {
        $username = $base . (++$i);
    }

    $uid = wp_insert_user([
        'user_login' => $username,
        'user_pass' => $password,
        'user_email' => $email,
        'display_name' => $name,
        'role' => $role,
    ]);
    if (is_wp_error($uid)) {
        return new WP_REST_Response(['error' => $uid->get_error_message()], 422);
    }
    ask_log_activity('user.create', $name . ' (' . $email . ') sebagai ' . $role);
    return new WP_REST_Response(ask_format_admin_user(get_user_by('id', $uid)), 201);
}

function ask_admin_update_user(WP_REST_Request $request): WP_REST_Response {
    $id = (int) $request->get_param('id');
    $target = get_user_by('id', $id);
    if (!$target) {
        return new WP_REST_Response(['error' => 'Pengguna tidak ditemukan.'], 404);
    }
    if ($id === get_current_user_id()) {
        return new WP_REST_Response(['error' => 'Tidak dapat mengubah peran akun sendiri.'], 422);
    }
    $p = $request->get_json_params();
    $role = sanitize_key((string) ($p['role'] ?? ''));
    if (!in_array($role, ask_allowed_admin_roles(), true)) {
        return new WP_REST_Response(['error' => 'Peran tidak valid.'], 422);
    }
    if (user_can($target, 'manage_options') && $role !== 'administrator') {
        $admins = get_users(['role' => 'administrator', 'fields' => 'ID']);
        if (count($admins) <= 1) {
            return new WP_REST_Response(['error' => 'Tidak dapat menurunkan peran administrator terakhir.'], 422);
        }
    }
    $res = wp_update_user(['ID' => $id, 'role' => $role]);
    if (is_wp_error($res)) {
        return new WP_REST_Response(['error' => 'Gagal mengubah peran pengguna.'], 500);
    }
    ask_log_activity('user.role', $target->display_name . ' → ' . $role);
    return new WP_REST_Response(ask_format_admin_user(get_user_by('id', $id)), 200);
}

function ask_admin_delete_user(WP_REST_Request $request): WP_REST_Response {
    $id = (int) $request->get_param('id');
    $target = get_user_by('id', $id);
    if (!$target) {
        return new WP_REST_Response(['error' => 'Pengguna tidak ditemukan.'], 404);
    }
    if ($id === get_current_user_id()) {
        return new WP_REST_Response(['error' => 'Tidak dapat menghapus akun sendiri.'], 422);
    }
    if (user_can($target, 'manage_options')) {
        $admins = get_users(['role' => 'administrator', 'fields' => 'ID']);
        if (count($admins) <= 1) {
            return new WP_REST_Response(['error' => 'Tidak dapat menghapus administrator terakhir.'], 422);
        }
    }
    require_once ABSPATH . 'wp-admin/includes/user.php';
    // Reassign any posts owned by the deleted user to the current admin instead of deleting them.
    if (!wp_delete_user($id, get_current_user_id())) {
        return new WP_REST_Response(['error' => 'Gagal menghapus pengguna.'], 500);
    }
    ask_log_activity('user.delete', $target->display_name . ' (' . $target->user_email . ')');
    return new WP_REST_Response(['ok' => true, 'id' => $id], 200);
}
