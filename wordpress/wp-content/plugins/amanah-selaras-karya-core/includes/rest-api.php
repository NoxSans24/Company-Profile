<?php
if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    register_rest_route('ask/v1', '/properties', [
        'methods' => 'GET',
        'callback' => 'ask_rest_get_properties',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/properties/(?P<slug>[a-zA-Z0-9_-]+)', [
        'methods' => 'GET',
        'callback' => 'ask_rest_get_property_by_slug',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/settings', [
        'methods' => 'GET',
        'callback' => 'ask_rest_get_settings',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/faqs', [
        'methods' => 'GET',
        'callback' => 'ask_rest_get_faqs',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/articles', [
        'methods' => 'GET',
        'callback' => 'ask_rest_get_articles',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/articles/(?P<slug>[a-zA-Z0-9_-]+)', [
        'methods' => 'GET',
        'callback' => 'ask_rest_get_article_by_slug',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('ask/v1', '/inquiries', [
        'methods' => 'POST',
        'callback' => 'ask_rest_create_inquiry',
        'permission_callback' => '__return_true',
    ]);
});

function ask_format_property(WP_Post $post): array {
    $id = $post->ID;
    $meta = fn(string $k) => get_post_meta($id, $k, true);

    $split_lines = function ($val): array {
        if (!is_string($val) || trim($val) === '') {
            return [];
        }
        return array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $val))));
    };

    $gallery = [];
    $thumb_id = get_post_thumbnail_id($id);
    if ($thumb_id) {
        $src = wp_get_attachment_image_src($thumb_id, 'large');
        if ($src) {
            $gallery[] = [
                'url' => $src[0],
                'width' => (int) $src[1],
                'height' => (int) $src[2],
                'alt' => (string) get_post_meta($thumb_id, '_wp_attachment_image_alt', true) ?: $post->post_title,
            ];
        }
    }

    $gallery_ids = array_filter(array_map('absint', explode(',', (string) $meta('_ask_galeri_ids'))));
    foreach ($gallery_ids as $att_id) {
        if ($att_id === $thumb_id) {
            continue;
        }
        $src = wp_get_attachment_image_src($att_id, 'large');
        if ($src) {
            $gallery[] = [
                'url' => $src[0],
                'width' => (int) $src[1],
                'height' => (int) $src[2],
                'alt' => (string) get_post_meta($att_id, '_wp_attachment_image_alt', true) ?: $post->post_title,
            ];
        }
    }

    $image_urls = [];
    foreach ($split_lines($meta('_ask_image_urls')) as $raw_url) {
        $clean_url = esc_url_raw($raw_url, ['http', 'https']);
        if ($clean_url !== '') {
            $image_urls[] = $clean_url;
            $gallery[] = [
                'url' => $clean_url,
                'width' => 1200,
                'height' => 900,
                'alt' => $post->post_title,
            ];
        }
    }

    // Deduplicate gallery entries by URL while preserving display order.
    $seen_gallery = [];
    $deduped_gallery = [];
    foreach ($gallery as $g) {
        if (!isset($seen_gallery[$g['url']])) {
            $seen_gallery[$g['url']] = true;
            $deduped_gallery[] = $g;
        }
    }
    $gallery = $deduped_gallery;

    $int_or_null = fn(string $k) => ($meta($k) !== '' && (int) $meta($k) > 0) ? (int) $meta($k) : null;

    return [
        'id' => $id,
        'slug' => $post->post_name,
        'title' => html_entity_decode(get_the_title($post), ENT_QUOTES, 'UTF-8'),
        'excerpt' => wp_strip_all_tags($post->post_excerpt),
        'description' => wp_kses_post(apply_filters('the_content', $post->post_content)),
        'tujuan' => (string) ($meta('_ask_tujuan') ?: 'jual'),
        'periodeSewa' => (string) ($meta('_ask_periode_sewa') ?: 'tahun'),
        'status' => (string) ($meta('_ask_status') ?: 'tersedia'),
        'tipe' => (string) $meta('_ask_tipe'),
        'harga' => $int_or_null('_ask_harga'),
        'lokasi' => (string) $meta('_ask_lokasi'),
        'luasTanah' => $int_or_null('_ask_luas_tanah'),
        'luasBangunan' => $int_or_null('_ask_luas_bangunan'),
        'kamarTidur' => $int_or_null('_ask_kamar_tidur'),
        'kamarMandi' => $int_or_null('_ask_kamar_mandi'),
        'garasi' => (string) $meta('_ask_garasi'),
        'kondisi' => (string) $meta('_ask_kondisi'),
        'legalitasTerverifikasi' => (string) $meta('_ask_legalitas_terverifikasi'),
        'fasilitas' => $split_lines($meta('_ask_fasilitas')),
        'fasilitasSekitar' => $split_lines($meta('_ask_fasilitas_sekitar')),
        'petaEmbedUrl' => (string) $meta('_ask_peta_embed_url'),
        'unggulan' => (bool) $meta('_ask_unggulan'),
        'enableKpr' => $meta('_ask_enable_kpr') === '' ? true : (bool) $meta('_ask_enable_kpr'),
        'brochureUrl' => (string) $meta('_ask_brochure_url'),
        'whatsappNumber' => (string) $meta('_ask_whatsapp_number'),
        'imageUrls' => $image_urls,
        'gallery' => $gallery,
        'updatedAt' => get_the_modified_date('c', $post),
    ];
}

function ask_rest_get_properties(WP_REST_Request $request): WP_REST_Response {
    $page = max(1, (int) $request->get_param('page'));
    $per_page = min(48, max(1, (int) ($request->get_param('per_page') ?: 12)));
    $meta_query = ['relation' => 'AND'];

    $tujuan = sanitize_text_field((string) $request->get_param('tujuan'));
    if (in_array($tujuan, ['jual', 'sewa'], true)) {
        $meta_query[] = ['key' => '_ask_tujuan', 'value' => $tujuan];
    }

    $tipe = sanitize_text_field((string) $request->get_param('tipe'));
    if ($tipe !== '') {
        $meta_query[] = ['key' => '_ask_tipe', 'value' => $tipe];
    }

    $lokasi = sanitize_text_field((string) $request->get_param('lokasi'));
    if ($lokasi !== '') {
        $meta_query[] = ['key' => '_ask_lokasi', 'value' => $lokasi, 'compare' => 'LIKE'];
    }

    $min_harga = absint($request->get_param('min_harga'));
    if ($min_harga > 0) {
        $meta_query[] = ['key' => '_ask_harga', 'value' => $min_harga, 'type' => 'NUMERIC', 'compare' => '>='];
    }

    $max_harga = absint($request->get_param('max_harga'));
    if ($max_harga > 0) {
        $meta_query[] = ['key' => '_ask_harga', 'value' => $max_harga, 'type' => 'NUMERIC', 'compare' => '<='];
    }

    $min_lt = absint($request->get_param('min_lt'));
    if ($min_lt > 0) {
        $meta_query[] = ['key' => '_ask_luas_tanah', 'value' => $min_lt, 'type' => 'NUMERIC', 'compare' => '>='];
    }

    $min_lb = absint($request->get_param('min_lb'));
    if ($min_lb > 0) {
        $meta_query[] = ['key' => '_ask_luas_bangunan', 'value' => $min_lb, 'type' => 'NUMERIC', 'compare' => '>='];
    }

    $min_kt = absint($request->get_param('min_kt'));
    if ($min_kt > 0) {
        $meta_query[] = ['key' => '_ask_kamar_tidur', 'value' => $min_kt, 'type' => 'NUMERIC', 'compare' => '>='];
    }

    if ($request->get_param('unggulan') === '1' || $request->get_param('unggulan') === 'true') {
        $meta_query[] = ['key' => '_ask_unggulan', 'value' => '1'];
    }

    $args = [
        'post_type' => 'properti',
        'post_status' => 'publish',
        'posts_per_page' => $per_page,
        'paged' => $page,
        'meta_query' => $meta_query,
    ];

    $search = sanitize_text_field((string) $request->get_param('search'));
    if ($search !== '') {
        $args['s'] = $search;
    }

    $sort = sanitize_text_field((string) $request->get_param('sort'));
    $clauses_filter = null;
    if ($sort === 'harga_asc' || $sort === 'harga_desc') {
        $direction = $sort === 'harga_asc' ? 'ASC' : 'DESC';
        $clauses_filter = function (array $clauses) use ($direction): array {
            global $wpdb;
            $clauses['join'] .= " LEFT JOIN {$wpdb->postmeta} AS ask_hp ON ({$wpdb->posts}.ID = ask_hp.post_id AND ask_hp.meta_key = '_ask_harga')";
            $clauses['groupby'] = "{$wpdb->posts}.ID";
            $clauses['orderby'] = "CASE WHEN ask_hp.meta_value IS NULL OR ask_hp.meta_value = '' OR CAST(ask_hp.meta_value AS UNSIGNED) = 0 THEN 1 ELSE 0 END ASC, CAST(ask_hp.meta_value AS UNSIGNED) {$direction}, {$wpdb->posts}.post_date DESC";
            return $clauses;
        };
        add_filter('posts_clauses', $clauses_filter, 20);
    } else {
        $args['orderby'] = 'date';
        $args['order'] = 'DESC';
    }

    $query = new WP_Query($args);
    if ($clauses_filter !== null) {
        remove_filter('posts_clauses', $clauses_filter, 20);
    }
    $items = array_map('ask_format_property', $query->posts);

    // Derive available filter facets strictly from published properties (cached + bulk meta load to avoid N+1).
    $facets = get_transient('ask_property_facets_v1');
    if (!is_array($facets)) {
        $all_posts = get_posts([
            'post_type' => 'properti',
            'post_status' => 'publish',
            'posts_per_page' => 200,
            'fields' => 'ids',
        ]);
        if (!empty($all_posts)) {
            update_meta_cache('post', $all_posts);
        }
        $locations = [];
        $types = [];
        $has_lt = false;
        $has_lb = false;
        $has_kt = false;
        foreach ($all_posts as $pid) {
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
    }

    $response = new WP_REST_Response([
        'items' => $items,
        'total' => (int) $query->found_posts,
        'page' => $page,
        'totalPages' => max(1, (int) $query->max_num_pages),
        'availableFilters' => $facets,
    ], 200);
    $response->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    return $response;
}

function ask_rest_get_property_by_slug(WP_REST_Request $request): WP_REST_Response {
    $slug = sanitize_title((string) $request->get_param('slug'));
    $posts = get_posts([
        'post_type' => 'properti',
        'post_status' => 'publish',
        'name' => $slug,
        'posts_per_page' => 1,
    ]);

    if (empty($posts)) {
        return new WP_REST_Response(['error' => 'Properti tidak ditemukan.'], 404);
    }

    $response = new WP_REST_Response(ask_format_property($posts[0]), 200);
    $response->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    return $response;
}

function ask_rest_get_settings(): WP_REST_Response {
    $s = ask_get_business_settings();
    $content = function_exists('ask_get_site_content') ? ask_get_site_content() : [];
    $response = new WP_REST_Response([
        'whatsappNumber' => $s['whatsapp_number'],
        'whatsappDefaultMessage' => $s['whatsapp_default_message'],
        'email' => $s['email'],
        'address' => $s['address'],
        'officeHours' => $s['office_hours'],
        'privacyNotice' => $s['privacy_notice'],
        'instagramUrl' => (string) ($s['instagram_url'] ?? ''),
        'facebookUrl' => (string) ($s['facebook_url'] ?? ''),
        'youtubeUrl' => (string) ($s['youtube_url'] ?? ''),
        'logoUrl' => (string) ($s['logo_url'] ?? ''),
        'siteContent' => $content,
    ], 200);
    $response->header('Cache-Control', 'public, max-age=60');
    return $response;
}

function ask_rest_get_faqs(): WP_REST_Response {
    $posts = get_posts([
        'post_type' => 'ask_faq',
        'post_status' => 'publish',
        'posts_per_page' => 50,
        'orderby' => 'menu_order',
        'order' => 'ASC',
    ]);

    $items = array_map(fn(WP_Post $p) => [
        'id' => $p->ID,
        'question' => html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8'),
        'answer' => wp_strip_all_tags($p->post_content),
        'category' => (string) (get_post_meta($p->ID, '_ask_faq_category', true) ?: 'Umum'),
    ], $posts);

    $response = new WP_REST_Response(['items' => $items], 200);
    $response->header('Cache-Control', 'public, max-age=300');
    return $response;
}

function ask_format_article(WP_Post $post): array {
    $thumb_url = get_the_post_thumbnail_url($post->ID, 'large') ?: '';
    if ($thumb_url === '') {
        $thumb_url = esc_url_raw((string) get_post_meta($post->ID, '_ask_article_cover_url', true), ['http', 'https']);
    }
    $meta_cat = trim((string) get_post_meta($post->ID, '_ask_article_category', true));
    $cats = get_the_category($post->ID);
    $category = $meta_cat !== '' ? $meta_cat : (!empty($cats) ? $cats[0]->name : 'Panduan Properti');
    $excerpt = $post->post_excerpt
        ? wp_strip_all_tags($post->post_excerpt)
        : wp_trim_words(wp_strip_all_tags($post->post_content), 28, '...');

    return [
        'id' => $post->ID,
        'slug' => $post->post_name,
        'title' => html_entity_decode(get_the_title($post), ENT_QUOTES, 'UTF-8'),
        'excerpt' => $excerpt,
        'content' => wp_kses_post(apply_filters('the_content', $post->post_content)),
        'category' => $category,
        'coverUrl' => $thumb_url,
        'publishedAt' => get_the_date('c', $post),
    ];
}

function ask_rest_get_articles(WP_REST_Request $request): WP_REST_Response {
    $page = max(1, (int) $request->get_param('page'));
    $per_page = min(48, max(1, (int) ($request->get_param('per_page') ?: 24)));
    $query = new WP_Query([
        'post_type' => 'post',
        'post_status' => 'publish',
        'posts_per_page' => $per_page,
        'paged' => $page,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);
    $items = array_map('ask_format_article', $query->posts);
    $response = new WP_REST_Response([
        'items' => $items,
        'total' => (int) $query->found_posts,
        'page' => $page,
        'totalPages' => max(1, (int) $query->max_num_pages),
    ], 200);
    $response->header('Cache-Control', 'public, max-age=120');
    return $response;
}

function ask_rest_get_article_by_slug(WP_REST_Request $request): WP_REST_Response {
    $slug = sanitize_title((string) $request->get_param('slug'));
    $posts = get_posts([
        'post_type' => 'post',
        'post_status' => 'publish',
        'name' => $slug,
        'posts_per_page' => 1,
    ]);
    if (empty($posts)) {
        return new WP_REST_Response(['error' => 'Artikel tidak ditemukan.'], 404);
    }
    $response = new WP_REST_Response(ask_format_article($posts[0]), 200);
    $response->header('Cache-Control', 'public, max-age=120');
    return $response;
}

function ask_rest_create_inquiry(WP_REST_Request $request): WP_REST_Response {
    $params = $request->get_json_params();
    if (!is_array($params)) {
        return new WP_REST_Response(['error' => 'Format permintaan tidak valid.'], 400);
    }

    $res = ask_public_inquiry_submit($params);
    $status = (int) ($res['status'] ?? ($res['ok'] ? 201 : 422));
    if (empty($res['ok'])) {
        return new WP_REST_Response([
            'error' => (string) ($res['message'] ?? 'Permintaan tidak valid.'),
        ], $status);
    }

    $payload = [
        'ok' => true,
        'message' => (string) ($res['message'] ?? 'Permintaan diterima.'),
    ];
    if (isset($res['id'])) {
        $payload['id'] = (int) $res['id'];
    }
    return new WP_REST_Response($payload, $status);
}
