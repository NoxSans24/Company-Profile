<?php
if (!defined('ABSPATH')) {
    exit;
}

function ask_theme_seo_mapping(): array {
    return [
        'katalog' => [
            'title' => 'Katalog Properti Dijual & Disewa | Amanah Selaras Karya',
            'desc' => 'Telusuri daftar properti dijual dan disewa dari Amanah Selaras Karya dengan filter lokasi, tipe, harga, luas tanah/bangunan, dan jumlah kamar.',
        ],
        'titip-jual' => [
            'title' => 'Titip Jual / Sewa Properti | Amanah Selaras Karya',
            'desc' => 'Titipkan properti Anda untuk dipasarkan oleh tim Amanah Selaras Karya secara transparan tanpa biaya tersembunyi.',
        ],
        'tentang-kami' => [
            'title' => 'Tentang Kami | Amanah Selaras Karya',
            'desc' => 'Profil, visi, misi, dan keunggulan layanan Amanah Selaras Karya sebagai mitra jual, beli, sewa, dan perantara properti.',
        ],
        'kontak' => [
            'title' => 'FAQ & Kontak | Amanah Selaras Karya',
            'desc' => 'Pertanyaan umum seputar alur transaksi, survei, legalitas, KPR, serta saluran kontak resmi Amanah Selaras Karya.',
        ],
        'artikel' => [
            'title' => 'Artikel & Panduan Properti | Amanah Selaras Karya',
            'desc' => 'Tips membeli rumah, panduan pengajuan KPR, dan wawasan legalitas properti dari Amanah Selaras Karya.',
        ],
    ];
}

function ask_theme_seo_data(): array {
    $site = 'Amanah Selaras Karya';
    $default_image = ask_theme_image('/images/ask-hero.jpg');
    $data = [
        'title' => '',
        'desc' => '',
        'canonical' => '',
        'image' => $default_image,
        'type' => 'website',
        'robots' => '',
        'jsonld' => [],
    ];

    if (is_front_page()) {
        $data['title'] = 'Amanah Selaras Karya | Broker & Jasa Properti Terpercaya';
        $data['desc'] = 'Jasa jual, beli, sewa, dan perantara properti untuk rumah, tanah kavling, ruko, apartemen, dan properti komersial dengan transaksi transparan.';
        $data['canonical'] = home_url('/');
        $data['jsonld'][] = [
            '@context' => 'https://schema.org',
            '@type' => 'RealEstateAgent',
            'name' => $site,
            'url' => home_url('/'),
            'logo' => ask_theme_image('/images/logo-ask.png'),
            'image' => $default_image,
            'email' => ask_theme_setting('email'),
            'telephone' => ask_theme_setting('whatsapp_number') !== '' ? '+' . ask_theme_setting('whatsapp_number') : '',
            'address' => ask_theme_setting('address'),
        ];
        return $data;
    }

    if (is_singular('properti')) {
        $post = get_queried_object();
        if ($post instanceof WP_Post && function_exists('ask_format_property')) {
            $prop = ask_format_property($post);
            $data['title'] = $prop['title'] . ' | ' . $site;
            $desc = $prop['excerpt'] !== '' ? $prop['excerpt'] : wp_trim_words(wp_strip_all_tags($prop['description']), 28, '...');
            $data['desc'] = $desc;
            $data['canonical'] = get_permalink($post);
            if (!empty($prop['gallery'][0]['url'])) {
                $data['image'] = ask_theme_image((string) $prop['gallery'][0]['url']);
            }
            $data['type'] = 'article';
            $listing = [
                '@context' => 'https://schema.org',
                '@type' => 'RealEstateListing',
                'name' => $prop['title'],
                'description' => $desc,
                'url' => get_permalink($post),
                'image' => $data['image'],
                'dateModified' => $prop['updatedAt'] ?: null,
                'address' => $prop['lokasi'] !== '' ? ['@type' => 'PostalAddress', 'addressLocality' => $prop['lokasi'], 'addressCountry' => 'ID'] : null,
            ];
            if (!empty($prop['harga'])) {
                $listing['offers'] = [
                    '@type' => 'Offer',
                    'price' => (int) $prop['harga'],
                    'priceCurrency' => 'IDR',
                    'availability' => 'https://schema.org/InStock',
                    'url' => get_permalink($post),
                ];
            }
            $data['jsonld'][] = array_filter($listing, fn($v) => $v !== null);
            $data['jsonld'][] = ask_theme_breadcrumb_ld([
                ['name' => 'Beranda', 'url' => home_url('/')],
                ['name' => 'Katalog', 'url' => home_url('/katalog/')],
                ['name' => $prop['title'], 'url' => get_permalink($post)],
            ]);
        }
        return $data;
    }

    if (is_singular('post')) {
        $post = get_queried_object();
        if ($post instanceof WP_Post) {
            $data['title'] = html_entity_decode(get_the_title($post), ENT_QUOTES, 'UTF-8') . ' | ' . $site;
            $excerpt = $post->post_excerpt ? wp_strip_all_tags($post->post_excerpt) : wp_trim_words(wp_strip_all_tags($post->post_content), 28, '...');
            $data['desc'] = $excerpt;
            $data['canonical'] = get_permalink($post);
            $cover = get_the_post_thumbnail_url($post->ID, 'large') ?: '';
            if ($cover === '') {
                $cover = esc_url_raw((string) get_post_meta($post->ID, '_ask_article_cover_url', true), ['http', 'https']);
            }
            if ($cover !== '') {
                $data['image'] = ask_theme_image($cover);
            }
            $data['type'] = 'article';
            $data['jsonld'][] = [
                '@context' => 'https://schema.org',
                '@type' => 'Article',
                'headline' => get_the_title($post),
                'description' => $excerpt,
                'image' => $data['image'],
                'datePublished' => get_the_date('c', $post),
                'dateModified' => get_the_modified_date('c', $post),
                'author' => ['@type' => 'Organization', 'name' => $site],
                'publisher' => ['@type' => 'Organization', 'name' => $site, 'logo' => ['@type' => 'ImageObject', 'url' => ask_theme_image('/images/logo-ask.png')]],
                'mainEntityOfPage' => get_permalink($post),
            ];
            $data['jsonld'][] = ask_theme_breadcrumb_ld([
                ['name' => 'Beranda', 'url' => home_url('/')],
                ['name' => 'Artikel', 'url' => home_url('/artikel/')],
                ['name' => html_entity_decode(get_the_title($post), ENT_QUOTES, 'UTF-8'), 'url' => get_permalink($post)],
            ]);
        }
        return $data;
    }

    if (is_page()) {
        $slug = (string) get_post_field('post_name', get_queried_object_id());
        $map = ask_theme_seo_mapping();
        if (isset($map[$slug])) {
            $data['title'] = $map[$slug]['title'];
            $data['desc'] = $map[$slug]['desc'];
        } else {
            $data['title'] = get_the_title() . ' | ' . $site;
            $data['desc'] = wp_trim_words(wp_strip_all_tags((string) get_post_field('post_content', get_queried_object_id())), 28, '...');
        }
        $data['canonical'] = get_permalink();
        $data['jsonld'][] = ask_theme_breadcrumb_ld([
            ['name' => 'Beranda', 'url' => home_url('/')],
            ['name' => get_the_title(), 'url' => get_permalink()],
        ]);
        if ($slug === 'kontak' && function_exists('ask_theme_faqs')) {
            $faqs = ask_theme_faqs();
            if (!empty($faqs)) {
                $data['jsonld'][] = [
                    '@context' => 'https://schema.org',
                    '@type' => 'FAQPage',
                    'mainEntity' => array_map(fn($item) => [
                        '@type' => 'Question',
                        'name' => $item['question'],
                        'acceptedAnswer' => [
                            '@type' => 'Answer',
                            'text' => $item['answer'],
                        ],
                    ], $faqs),
                ];
            }
        }
        return $data;
    }

    if (is_home()) {
        $data['title'] = 'Artikel & Panduan Properti | ' . $site;
        $data['desc'] = 'Tips membeli rumah, panduan pengajuan KPR, dan wawasan legalitas properti dari Amanah Selaras Karya.';
        $data['canonical'] = home_url('/artikel/');
        return $data;
    }

    if (is_404()) {
        $data['title'] = 'Halaman Tidak Ditemukan | ' . $site;
        $data['desc'] = 'Halaman yang Anda cari tidak ditemukan.';
        $data['robots'] = 'noindex, follow';
        return $data;
    }

    $data['title'] = wp_get_document_title();
    $data['canonical'] = home_url(add_query_arg([]));
    return $data;
}

function ask_theme_breadcrumb_ld(array $crumbs): array {
    $items = [];
    foreach ($crumbs as $i => $crumb) {
        $items[] = [
            '@type' => 'ListItem',
            'position' => $i + 1,
            'name' => $crumb['name'],
            'item' => $crumb['url'],
        ];
    }
    return [
        '@context' => 'https://schema.org',
        '@type' => 'BreadcrumbList',
        'itemListElement' => $items,
    ];
}

add_filter('pre_get_document_title', function ($title) {
    if (is_feed() || is_admin()) {
        return $title;
    }
    $data = ask_theme_seo_data();
    return $data['title'] !== '' ? $data['title'] : $title;
});

add_action('wp_head', function () {
    if (is_feed() || is_admin()) {
        return;
    }
    $data = ask_theme_seo_data();
    if ($data['desc'] !== '') {
        printf("<meta name=\"description\" content=\"%s\">\n", esc_attr($data['desc']));
    }
    if ($data['robots'] !== '') {
        printf("<meta name=\"robots\" content=\"%s\">\n", esc_attr($data['robots']));
    }
    if ($data['canonical'] !== '') {
        printf("<link rel=\"canonical\" href=\"%s\">\n", esc_url($data['canonical']));
    }
    printf("<meta property=\"og:type\" content=\"%s\">\n", esc_attr($data['type']));
    printf("<meta property=\"og:title\" content=\"%s\">\n", esc_attr($data['title']));
    if ($data['desc'] !== '') {
        printf("<meta property=\"og:description\" content=\"%s\">\n", esc_attr($data['desc']));
    }
    if ($data['image'] !== '') {
        printf("<meta property=\"og:image\" content=\"%s\">\n", esc_url($data['image']));
        printf("<meta name=\"twitter:card\" content=\"summary_large_image\">\n");
    } else {
        printf("<meta name=\"twitter:card\" content=\"summary\">\n");
    }
    printf("<meta name=\"twitter:title\" content=\"%s\">\n", esc_attr($data['title']));
    if ($data['desc'] !== '') {
        printf("<meta name=\"twitter:description\" content=\"%s\">\n", esc_attr($data['desc']));
    }
    if ($data['canonical'] !== '') {
        printf("<meta property=\"og:url\" content=\"%s\">\n", esc_url($data['canonical']));
    }
    foreach ($data['jsonld'] as $schema) {
        echo '<script type="application/ld+json">' . wp_json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "</script>\n";
    }
}, 2);

add_filter('robots_txt', function ($output, $is_public) {
    if (!$is_public) {
        return $output;
    }
    return implode("\n", [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin/',
        'Disallow: /admin',
        '',
        'Sitemap: ' . home_url('/sitemap.xml'),
        '',
    ]);
}, 10, 2);

add_filter('wp_sitemaps_enabled', '__return_false');

add_action('template_redirect', function () {
    $request_uri = (string) ($_SERVER['REQUEST_URI'] ?? '');
    $path = (string) wp_parse_url($request_uri, PHP_URL_PATH);
    $expected_path = (string) wp_parse_url(home_url('/sitemap.xml'), PHP_URL_PATH);
    if (rtrim($expected_path, '/') !== rtrim($path, '/')) {
        return;
    }

    $xml_escape = fn(string $v): string => htmlspecialchars($v, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    $entries = [];
    $static_paths = [
        ['path' => '/', 'priority' => '1.0', 'changefreq' => 'daily'],
        ['path' => '/katalog/', 'priority' => '0.9', 'changefreq' => 'daily'],
        ['path' => '/titip-jual/', 'priority' => '0.8', 'changefreq' => 'weekly'],
        ['path' => '/tentang-kami/', 'priority' => '0.7', 'changefreq' => 'monthly'],
        ['path' => '/artikel/', 'priority' => '0.8', 'changefreq' => 'weekly'],
        ['path' => '/kontak/', 'priority' => '0.8', 'changefreq' => 'monthly'],
    ];
    foreach ($static_paths as $item) {
        $entries[] = '  <url><loc>' . $xml_escape(home_url($item['path'])) . '</loc><changefreq>' . $item['changefreq'] . '</changefreq><priority>' . $item['priority'] . '</priority></url>';
    }

    $properties = get_posts([
        'post_type' => 'properti',
        'post_status' => 'publish',
        'posts_per_page' => -1,
        'orderby' => 'modified',
        'order' => 'DESC',
    ]);
    foreach ($properties as $post) {
        $lastmod = get_the_modified_date('c', $post);
        $entries[] = '  <url><loc>' . $xml_escape((string) get_permalink($post)) . '</loc>'
            . ($lastmod ? '<lastmod>' . $xml_escape($lastmod) . '</lastmod>' : '')
            . '<changefreq>weekly</changefreq><priority>0.8</priority></url>';
    }

    $articles = get_posts([
        'post_type' => 'post',
        'post_status' => 'publish',
        'posts_per_page' => -1,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);
    foreach ($articles as $post) {
        $lastmod = get_the_modified_date('c', $post);
        $entries[] = '  <url><loc>' . $xml_escape((string) get_permalink($post)) . '</loc>'
            . ($lastmod ? '<lastmod>' . $xml_escape($lastmod) . '</lastmod>' : '')
            . '<changefreq>monthly</changefreq><priority>0.7</priority></url>';
    }

    $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n" . implode("\n", $entries) . "\n</urlset>\n";
    status_header(200);
    header('Content-Type: application/xml; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    echo $xml;
    exit;
}, 0);
