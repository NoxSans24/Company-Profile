<?php
/**
 * Amanah Selaras Karya - Hybrid WordPress Theme Functions
 *
 * Menggabungkan WordPress PHP Theme (SEO meta, initial HTML shell, routing, media rewrite)
 * dengan embed hasil build React SPA (Vite + React Router).
 */

if (!defined('ABSPATH')) {
    exit;
}

define('ASK_THEME_VERSION', '1.0.0');
define('ASK_BUILD_DIR', get_template_directory() . '/build');
define('ASK_BUILD_URI', get_template_directory_uri() . '/build');

/**
 * Setup fitur tema WordPress.
 */
function ask_theme_setup(): void {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', ['search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script']);
    add_theme_support('custom-logo', [
        'height' => 44,
        'width' => 190,
        'flex-height' => true,
        'flex-width' => true,
    ]);

    remove_action('wp_head', 'wp_generator');
    remove_action('wp_head', 'wlwmanifest_link');
    remove_action('wp_head', 'rsd_link');
    remove_action('wp_head', 'wp_shortlink_wp_head');
}
add_action('after_setup_theme', 'ask_theme_setup');

/**
 * Ambil manifest hasil build Vite dari build/.vite/manifest.json.
 */
function ask_get_vite_manifest(): array {
    static $manifest = null;
    if ($manifest !== null) {
        return $manifest;
    }

    $manifest_path = ASK_BUILD_DIR . '/.vite/manifest.json';
    if (!is_readable($manifest_path)) {
        $manifest = [];
        return $manifest;
    }

    $raw = file_get_contents($manifest_path);
    $decoded = is_string($raw) ? json_decode($raw, true) : null;
    $manifest = is_array($decoded) ? $decoded : [];
    return $manifest;
}

/**
 * Enqueue CSS dan JS module hasil build React SPA.
 */
function ask_enqueue_assets(): void {
    wp_enqueue_style(
        'ask-google-fonts',
        'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap',
        [],
        null
    );

    $manifest = ask_get_vite_manifest();
    $entry = $manifest['app/entry.wp.tsx'] ?? null;

    if (is_array($entry)) {
        if (!empty($entry['css']) && is_array($entry['css'])) {
            foreach ($entry['css'] as $idx => $css_rel) {
                wp_enqueue_style(
                    'ask-react-css-' . $idx,
                    ASK_BUILD_URI . '/' . ltrim((string) $css_rel, '/'),
                    ['ask-google-fonts'],
                    ASK_THEME_VERSION
                );
            }
        }

        if (!empty($entry['file'])) {
            wp_enqueue_script(
                'ask-react-app',
                ASK_BUILD_URI . '/' . ltrim((string) $entry['file'], '/'),
                [],
                null,
                true
            );
        }
        return;
    }

    // Fallback jika manifest belum ada: scan folder build/assets
    $assets_dir = ASK_BUILD_DIR . '/assets';
    if (!is_dir($assets_dir)) {
        return;
    }
    foreach (scandir($assets_dir) ?: [] as $file) {
        if (str_ends_with($file, '.css')) {
            wp_enqueue_style('ask-react-css-' . md5($file), ASK_BUILD_URI . '/assets/' . $file, ['ask-google-fonts'], ASK_THEME_VERSION);
        } elseif (str_starts_with($file, 'entry.wp-') && str_ends_with($file, '.js')) {
            wp_enqueue_script('ask-react-app', ASK_BUILD_URI . '/assets/' . $file, [], null, true);
        }
    }
}
add_action('wp_enqueue_scripts', 'ask_enqueue_assets');

/**
 * Pastikan script entry React dimuat sebagai ES module (type="module").
 */
function ask_mark_script_as_module(string $tag, string $handle, string $src): string {
    if ($handle !== 'ask-react-app') {
        return $tag;
    }
    return sprintf(
        '<script type="module" crossorigin src="%s" id="%s-js"></script>' . "\n",
        esc_url($src),
        esc_attr($handle)
    );
}
add_filter('script_loader_tag', 'ask_mark_script_as_module', 10, 3);

/**
 * Ambil konfigurasi runtime untuk window.__ASK_WP_CONFIG__.
 */
function ask_get_runtime_config(): array {
    $home_path = wp_parse_url(home_url('/'), PHP_URL_PATH);
    $base_path = is_string($home_path) && $home_path !== '' ? $home_path : '/';

    $settings = null;
    if (function_exists('ask_rest_get_settings')) {
        $resp = ask_rest_get_settings();
        if ($resp instanceof WP_REST_Response) {
            $settings = $resp->get_data();
        }
    }

    if (!is_array($settings)) {
        $settings = [
            'whatsappNumber' => '',
            'whatsappDefaultMessage' => 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan properti.',
            'email' => '',
            'address' => '',
            'officeHours' => '',
            'privacyNotice' => 'Data Anda hanya digunakan untuk menindaklanjuti permintaan ini.',
            'instagramUrl' => '',
            'facebookUrl' => '',
            'youtubeUrl' => '',
            'logoUrl' => '',
            'siteContent' => [],
        ];
    }

    if (!is_array($settings['siteContent'] ?? null)) {
        $settings['siteContent'] = [];
    }

    if (empty($settings['siteContent']['testimonials'])) {
        $settings['siteContent']['testimonials'] = [
            [
                'name' => 'Andi & Laras Wijaya',
                'role' => 'Pembeli Rumah Pertama, Depok',
                'quote' => 'Sebagai pembeli rumah pertama, kami banyak dibantu memahami alur KPR dan dokumen. Komunikasi dengan notaris dan bank juga difasilitasi dengan rapi.',
                'avatarUrl' => home_url('/images/avatars/andi-laras.jpg'),
                'rating' => 5,
                'propertyImageUrl' => home_url('/images/ask-house-cluster.jpg'),
                'propertyLabel' => 'Unit Dibeli',
                'propertyTitle' => 'Rumah Hook Minimalis 2 Lantai Cinere Depok',
            ],
            [
                'name' => 'Fajar Nugroho',
                'role' => 'Investor Properti, Tangerang Selatan',
                'quote' => 'Informasi legalitas dan potensi sewa setiap unit disampaikan lengkap. Saya bisa membandingkan beberapa opsi sebelum memutuskan pembelian.',
                'avatarUrl' => home_url('/images/avatars/fajar.jpg'),
                'rating' => 5,
                'propertyImageUrl' => home_url('/images/ask-apartment.jpg'),
                'propertyLabel' => 'Unit Investasi',
                'propertyTitle' => 'Apartemen Modern 2BR Full Furnished BSD City',
            ],
            [
                'name' => 'Dimas Prasetyo',
                'role' => 'Pembeli Rumah, BSD City',
                'quote' => 'Proses survei lokasi cepat, kondisi rumah disampaikan apa adanya, dan tim membantu koordinasi dokumen sampai akad. Saya merasa tenang karena semua biaya dijelaskan sejak awal.',
                'avatarUrl' => home_url('/images/avatars/dimas.jpg'),
                'rating' => 5,
                'propertyImageUrl' => home_url('/images/ask-townhouse.jpg'),
                'propertyLabel' => 'Unit Dibeli',
                'propertyTitle' => 'Cluster Harmoni Residence 2 Lantai BSD City',
            ],
            [
                'name' => 'Ratna Kusuma',
                'role' => 'Pemilik Aset Komersial, Bekasi',
                'quote' => 'Menitipkan pemasaran ruko di Amanah Selaras Karya jauh lebih terarah. Tim menyaring calon penyewa serius sehingga negosiasi berlangsung cepat.',
                'avatarUrl' => home_url('/images/avatars/ratna.jpg'),
                'rating' => 5,
                'propertyImageUrl' => home_url('/images/ask-ruko.jpg'),
                'propertyLabel' => 'Unit Disewa',
                'propertyTitle' => 'Ruko Boulevard 3 Lantai Strategis Bekasi',
            ],
        ];
    }

    return [
        'restUrl' => untrailingslashit(rest_url('ask/v1')),
        'siteUrl' => untrailingslashit(get_site_url()),
        'homeUrl' => home_url('/'),
        'basePath' => $base_path,
        'themeUrl' => get_template_directory_uri(),
        'settings' => $settings,
    ];
}

/**
 * Hitung path relatif terhadap home_url('/') dari request saat ini.
 */
function ask_get_current_relative_path(): string {
    $request_uri = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '/';
    $req_path = (string) (wp_parse_url($request_uri, PHP_URL_PATH) ?: '/');
    $base_path = rtrim((string) (wp_parse_url(home_url('/'), PHP_URL_PATH) ?: '/'), '/');

    if ($base_path !== '' && ($req_path === $base_path || str_starts_with($req_path, $base_path . '/'))) {
        $req_path = '/' . ltrim(substr($req_path, strlen($base_path)), '/');
    }

    return '/' . ltrim($req_path, '/');
}

/**
 * Sajikan file statis /images/* dari build/images/* agar asset React tetap bekerja
 * di WordPress tanpa perlu salin manual ke root public.
 */
function ask_serve_theme_images(): void {
    $rel_path = ask_get_current_relative_path();
    if (!str_starts_with($rel_path, '/images/')) {
        return;
    }

    $sub_path = substr($rel_path, strlen('/images/'));
    if ($sub_path === '' || str_contains($sub_path, '..') || str_contains($sub_path, "\0")) {
        return;
    }

    $base_dir = realpath(ASK_BUILD_DIR . '/images');
    if ($base_dir === false) {
        return;
    }

    $target = realpath($base_dir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $sub_path));
    if ($target === false || !str_starts_with($target, $base_dir . DIRECTORY_SEPARATOR) || !is_file($target)) {
        return;
    }

    $ext = strtolower(pathinfo($target, PATHINFO_EXTENSION));
    $mime_map = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'svg' => 'image/svg+xml',
        'ico' => 'image/x-icon',
    ];
    if (!isset($mime_map[$ext])) {
        status_header(404);
        exit;
    }
    $mime = $mime_map[$ext];

    status_header(200);
    header('Content-Type: ' . $mime);
    header('X-Content-Type-Options: nosniff');
    if ($ext === 'svg') {
        header('Content-Security-Policy: sandbox');
    }
    header('Content-Length: ' . (string) filesize($target));
    header('Cache-Control: public, max-age=31536000, immutable');
    readfile($target);
    exit;
}
add_action('init', 'ask_serve_theme_images', 1);

/**
 * Tangani semua rute React SPA agar WordPress tidak mengembalikan 404
 * saat user membuka atau me-refresh /katalog, /properti/:slug, /admin/*, dll.
 */
function ask_is_spa_route(string $rel_path): bool {
    $exact_routes = [
        '/',
        '/katalog',
        '/titip-jual',
        '/tentang-kami',
        '/kontak',
        '/faq',
        '/artikel',
        '/admin',
        '/admin/login',
        '/admin/konten',
        '/admin/artikel',
        '/admin/faq',
        '/admin/sampah',
        '/admin/aktivitas',
        '/admin/pengguna',
        '/admin/permintaan',
        '/admin/pengaturan',
    ];

    $trimmed = untrailingslashit($rel_path);
    if ($trimmed === '') {
        $trimmed = '/';
    }

    if (in_array($trimmed, $exact_routes, true)) {
        return true;
    }

    return (bool) preg_match('#^/(properti|artikel)/[^/]+$#', $trimmed)
        || (bool) preg_match('#^/admin/properti/(?:baru|\d+)$#', $trimmed);
}

function ask_handle_spa_404(bool $preempt, WP_Query $wp_query): bool {
    if (is_admin() || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) {
        return $preempt;
    }

    $rel_path = ask_get_current_relative_path();
    if (ask_is_spa_route($rel_path)) {
        $wp_query->is_404 = false;
        if (!$wp_query->get_queried_object()) {
            $wp_query->is_singular = false;
            $wp_query->is_single = false;
            $wp_query->is_page = false;
            $wp_query->is_archive = false;
        }
        status_header(200);
        return true;
    }

    return $preempt;
}
add_filter('pre_handle_404', 'ask_handle_spa_404', 10, 2);

function ask_force_spa_template(string $template): string {
    if (is_admin() || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) {
        return $template;
    }

    $rel_path = ask_get_current_relative_path();
    if (ask_is_spa_route($rel_path)) {
        global $wp_query;
        if ($wp_query instanceof WP_Query) {
            $wp_query->is_404 = false;
            if (!$wp_query->get_queried_object()) {
                $wp_query->is_singular = false;
                $wp_query->is_single = false;
                $wp_query->is_page = false;
                $wp_query->is_archive = false;
            }
        }
        status_header(200);
        $index_tpl = get_template_directory() . '/index.php';
        if (is_readable($index_tpl)) {
            return $index_tpl;
        }
    }

    return $template;
}
add_filter('template_include', 'ask_force_spa_template', 99);

/**
 * Metadata SEO dinamis per rute untuk <head> PHP (mirip meta() di React Router).
 */
function ask_get_route_meta(): array {
    $rel_path = untrailingslashit(ask_get_current_relative_path());
    if ($rel_path === '') {
        $rel_path = '/';
    }

    $default = [
        'title' => 'Amanah Selaras Karya | Broker & Jasa Properti Terpercaya',
        'description' => 'Jasa jual, beli, sewa, dan perantara properti untuk rumah, tanah kavling, ruko, apartemen, dan properti komersial dengan transaksi transparan.',
        'image' => home_url('/images/ask-hero.jpg'),
        'robots' => 'index, follow',
    ];

    if (str_starts_with($rel_path, '/admin')) {
        return [
            'title' => 'Admin Panel | Amanah Selaras Karya',
            'description' => 'Panel administrasi Amanah Selaras Karya.',
            'image' => $default['image'],
            'robots' => 'noindex, nofollow',
        ];
    }

    $map = [
        '/katalog' => [
            'title' => 'Katalog Properti Dijual & Disewa | Amanah Selaras Karya',
            'description' => 'Telusuri daftar properti dijual dan disewa dari Amanah Selaras Karya dengan filter lokasi, tipe, harga, luas tanah/bangunan, dan jumlah kamar.',
        ],
        '/titip-jual' => [
            'title' => 'Titip Jual & Sewa Properti | Amanah Selaras Karya',
            'description' => 'Titipkan pemasaran jual atau sewa properti Anda bersama Amanah Selaras Karya secara aman, terstruktur, dan profesional.',
        ],
        '/tentang-kami' => [
            'title' => 'Tentang Kami | Amanah Selaras Karya',
            'description' => 'Mengenal Amanah Selaras Karya, mitra profesional pemasaran, transaksi, dan konsultasi properti Anda.',
        ],
        '/kontak' => [
            'title' => 'Hubungi Kami | Amanah Selaras Karya',
            'description' => 'Konsultasi properti, jadwalkan survei lokasi, atau hubungi tim Amanah Selaras Karya.',
        ],
        '/faq' => [
            'title' => 'FAQ Layanan Properti | Amanah Selaras Karya',
            'description' => 'Pertanyaan yang sering diajukan seputar jasa jual, beli, sewa, dan titip jual properti di Amanah Selaras Karya.',
        ],
        '/artikel' => [
            'title' => 'Artikel & Panduan Properti | Amanah Selaras Karya',
            'description' => 'Tips jual beli properti, panduan KPR, legalitas sertifikat, dan wawasan pasar properti dari Amanah Selaras Karya.',
        ],
    ];

    if (isset($map[$rel_path])) {
        return array_merge($default, $map[$rel_path]);
    }

    if (preg_match('#^/properti/([^/]+)$#', $rel_path, $m)) {
        $post = get_page_by_path($m[1], OBJECT, 'properti');
        if ($post instanceof WP_Post && $post->post_status === 'publish') {
            $thumb = get_the_post_thumbnail_url($post->ID, 'large');
            if (!$thumb) {
                $raw_urls = (string) get_post_meta($post->ID, '_ask_image_urls', true);
                foreach (preg_split('/\r\n|\r|\n/', $raw_urls) ?: [] as $line) {
                    $clean = esc_url_raw(trim($line), ['http', 'https']);
                    if ($clean !== '') {
                        $thumb = $clean;
                        break;
                    }
                }
            }
            return [
                'title' => $post->post_title . ' | Amanah Selaras Karya',
                'description' => wp_trim_words(wp_strip_all_tags($post->post_excerpt ?: $post->post_content), 26, '...') ?: $default['description'],
                'image' => $thumb ?: $default['image'],
                'robots' => 'index, follow',
            ];
        }
    }

    if (preg_match('#^/artikel/([^/]+)$#', $rel_path, $m)) {
        $post = get_page_by_path($m[1], OBJECT, 'post');
        if ($post instanceof WP_Post && $post->post_status === 'publish') {
            $thumb = get_the_post_thumbnail_url($post->ID, 'large');
            if (!$thumb) {
                $cover = esc_url_raw((string) get_post_meta($post->ID, '_ask_article_cover_url', true), ['http', 'https']);
                if ($cover !== '') {
                    $thumb = $cover;
                }
            }
            return [
                'title' => $post->post_title . ' | Amanah Selaras Karya',
                'description' => wp_trim_words(wp_strip_all_tags($post->post_excerpt ?: $post->post_content), 26, '...') ?: $default['description'],
                'image' => $thumb ?: $default['image'],
                'robots' => 'index, follow',
            ];
        }
    }

    return $default;
}

add_action('send_headers', function (): void {
    if (is_admin() || headers_sent()) {
        return;
    }
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
});
