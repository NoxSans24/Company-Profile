<?php
if (!defined('ABSPATH')) {
    exit;
}

define('ASK_THEME_VERSION', '1.0.0');

require_once __DIR__ . '/inc/setup.php';
require_once __DIR__ . '/inc/seo.php';
require_once __DIR__ . '/template-parts/property-card.php';

function ask_theme_setup(): void {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', ['search-form', 'gallery', 'caption', 'style', 'script']);
    register_nav_menus(['primary' => 'Navigasi Utama']);
}
add_action('after_setup_theme', 'ask_theme_setup');

function ask_theme_enqueue(): void {
    wp_enqueue_style(
        'ask-google-fonts',
        'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap',
        [],
        null
    );
    wp_enqueue_style('ask-theme', get_template_directory_uri() . '/assets/css/site.css', [], ASK_THEME_VERSION);
    wp_enqueue_script(
        'ask-theme',
        get_template_directory_uri() . '/assets/js/site.js',
        [],
        ASK_THEME_VERSION,
        true
    );
    wp_localize_script('ask-theme', 'ASK_THEME', [
        'home' => home_url('/'),
    ]);
}
add_action('wp_enqueue_scripts', 'ask_theme_enqueue');

function ask_theme_setting(string $key): string {
    $s = function_exists('ask_get_business_settings') ? ask_get_business_settings() : [];
    $value = $s[$key] ?? '';
    return is_string($value) ? $value : '';
}

function ask_theme_content(string $key): string {
    $c = function_exists('ask_get_site_content') ? ask_get_site_content() : [];
    $value = $c[$key] ?? '';
    return is_string($value) ? $value : '';
}

function ask_theme_testimonials(): array {
    $c = function_exists('ask_get_site_content') ? ask_get_site_content() : [];
    return is_array($c['testimonials'] ?? null) ? $c['testimonials'] : [];
}

/** Resolve /images/* paths (relative or same-host) from legacy options/seeded data to theme assets. */
function ask_theme_image(string $path): string {
    $path = trim($path);
    if ($path === '') {
        return '';
    }
    $home_host = strtolower((string) wp_parse_url(home_url('/'), PHP_URL_HOST));
    $parsed_host = strtolower((string) wp_parse_url($path, PHP_URL_HOST));
    $parsed_path = (string) wp_parse_url($path, PHP_URL_PATH);
    if ($parsed_path !== '' && str_starts_with($parsed_path, '/images/') && ($parsed_host === '' || $parsed_host === $home_host)) {
        $rel = substr($parsed_path, strlen('/images/'));
        $file = get_template_directory() . '/assets/images/' . $rel;
        if (is_file($file)) {
            return get_template_directory_uri() . '/assets/images/' . $rel;
        }
        return home_url($parsed_path);
    }
    if (str_starts_with($path, '/')) {
        return home_url($path);
    }
    return $path;
}

function ask_theme_whatsapp(string $number, string $message = ''): string {
    $number = preg_replace('/[^0-9]/', '', $number);
    if ($number === '') {
        return '';
    }
    if (str_starts_with($number, '0')) {
        $number = '62' . substr($number, 1);
    }
    $text = $message !== '' ? $message : 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai properti.';
    return 'https://wa.me/' . $number . '?text=' . rawurlencode($text);
}

function ask_theme_rupiah(?int $amount): string {
    if (!$amount || $amount <= 0) {
        return 'Hubungi Agen';
    }
    if ($amount >= 1000000000) {
        $val = rtrim(rtrim(number_format($amount / 1000000000, 2, ',', '.'), '0'), ',');
        return 'Rp ' . $val . ' M';
    }
    if ($amount >= 1000000) {
        $val = rtrim(rtrim(number_format($amount / 1000000, 1, ',', '.'), '0'), ',');
        return 'Rp ' . $val . ' Jt';
    }
    return 'Rp ' . number_format($amount, 0, ',', '.');
}

function ask_theme_type_label(string $tipe): string {
    $map = [
        'rumah_primary' => 'Rumah Primary',
        'rumah_secondary' => 'Rumah Secondary',
        'tanah_kavling' => 'Tanah Kavling',
        'ruko' => 'Ruko',
        'apartemen' => 'Apartemen',
        'komersial' => 'Properti Komersial',
    ];
    return $map[$tipe] ?? ($tipe !== '' ? ucwords(str_replace('_', ' ', $tipe)) : '');
}

function ask_theme_date(?string $iso): string {
    if (!$iso) {
        return '';
    }
    $ts = strtotime($iso);
    if (!$ts) {
        return '';
    }
    $months = [1 => 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return date('j', $ts) . ' ' . $months[(int) date('n', $ts)] . ' ' . date('Y', $ts);
}

function ask_theme_date_long(?string $iso): string {
    if (!$iso) {
        return '';
    }
    $ts = strtotime($iso);
    if (!$ts) {
        return '';
    }
    $months = [1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return date('j', $ts) . ' ' . $months[(int) date('n', $ts)] . ' ' . date('Y', $ts);
}

function ask_theme_property_url(array $p): string {
    if (!empty($p['url']) && is_string($p['url'])) {
        return $p['url'];
    }
    if (!empty($p['id']) && is_numeric($p['id'])) {
        $permalink = get_permalink((int) $p['id']);
        if ($permalink) {
            return $permalink;
        }
    }
    return home_url('/properti/' . rawurlencode((string) ($p['slug'] ?? '')) . '/');
}

function ask_theme_article_url(WP_Post $post): string {
    return home_url('/artikel/' . $post->post_name . '/');
}

/** Fetch all published FAQs as arrays matching the old REST shape. */
function ask_theme_faqs(): array {
    $posts = get_posts([
        'post_type' => 'ask_faq',
        'post_status' => 'publish',
        'posts_per_page' => -1,
        'orderby' => ['menu_order' => 'ASC', 'date' => 'ASC'],
    ]);
    return array_map(fn(WP_Post $p) => [
        'id' => $p->ID,
        'question' => html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8'),
        'answer' => wp_strip_all_tags($p->post_content),
        'category' => (string) (get_post_meta($p->ID, '_ask_faq_category', true) ?: 'Umum'),
    ], $posts);
}

/** Fetch articles with the same shape as ask_format_article(). */
function ask_theme_articles(int $limit = -1): array {
    $posts = get_posts([
        'post_type' => 'post',
        'post_status' => 'publish',
        'posts_per_page' => $limit,
        'orderby' => 'date',
        'order' => 'DESC',
    ]);
    if (!function_exists('ask_format_article')) {
        return [];
    }
    return array_map('ask_format_article', $posts);
}

/** Inline Lucide-style SVG icon. */
function ask_theme_icon(string $name, string $class = 'h-4 w-4', float $stroke = 2): string {
    static $icons = [
        'arrow-up-right' => '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
        'arrow-right' => '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
        'arrow-left' => '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
        'building-2' => '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
        'bookmark' => '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
        'chevron-left' => '<path d="m15 18-6-6 6-6"/>',
        'chevron-right' => '<path d="m9 18 6-6-6-6"/>',
        'map-pin' => '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
        'message-circle' => '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
        'search' => '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        'shield-check' => '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
        'check' => '<path d="M20 6 9 17l-5-5"/>',
        'check-circle' => '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
        'clock' => '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
        'landmark' => '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
        'key-round' => '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
        'star' => '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
        'sliders' => '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
        'rotate-ccw' => '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
        'mail' => '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
        'phone' => '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
        'book-open' => '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
        'help-circle' => '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
        'x' => '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
        'external-link' => '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
        'circle-alert' => '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
        'download' => '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
        'plus' => '<path d="M5 12h14"/><path d="M12 5v14"/>',
        'minus' => '<path d="M5 12h14"/>',
        'send' => '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
        'share' => '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>',
        'bed' => '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
        'bath' => '<path d="M10 4 8 6"/><path d="M17 19v2"/><path d="M2 12h20"/><path d="M7 19v2"/><path d="M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v7"/><path d="M4 12v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
        'car' => '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
        'file-text' => '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
        'home' => '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        'chevron-down' => '<path d="m6 9 6 6 6-6"/>',
        'search-x' => '<path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    ];
    $path = $icons[$name] ?? $icons['circle-alert'];
    return sprintf(
        '<svg aria-hidden="true" class="%s" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round">%s</svg>',
        esc_attr($class),
        esc_attr((string) $stroke),
        $path
    );
}

/** Render gliding pill tabs matching frontend/app/components/sliding-tabs.tsx. */
function ask_theme_sliding_tabs(array $options, string $active_id, array $opts = []): void {
    $aria_label = (string) ($opts['ariaLabel'] ?? '');
    $size = ($opts['size'] ?? 'md') === 'sm' ? 'sm' : 'md';
    $extra_class = trim((string) ($opts['class'] ?? ''));
    $attr_name = trim((string) ($opts['attr'] ?? ''));
    $pad_class = $size === 'sm'
        ? 'min-h-10 px-3.5 py-2 text-xs'
        : 'min-h-11 px-4 sm:px-5 py-2.5 text-xs sm:text-[13px]';
    ?>
    <div
        role="tablist"
        <?php if ($aria_label !== '') : ?>aria-label="<?php echo esc_attr($aria_label); ?>"<?php endif; ?>
        data-ask-sliding-tabs
        class="relative inline-flex w-max flex-nowrap items-center gap-0.5 rounded-full border border-ask-ink/10 bg-surface/90 p-1 shadow-[inset_0_1px_2px_rgba(24,41,47,0.05),0_8px_24px_-18px_rgba(24,41,47,0.28)]<?php echo $extra_class !== '' ? ' ' . esc_attr($extra_class) : ''; ?>"
    >
        <span
            data-ask-tab-pill
            aria-hidden="true"
            class="pointer-events-none absolute bottom-1 left-0 top-1 overflow-hidden rounded-full bg-gradient-to-br from-petrol-dark via-[#265D6F] to-ask-ink shadow-[0_6px_16px_-6px_rgba(24,41,47,0.5)]"
            style="width:0;transform:translate3d(0,0,0);opacity:0;"
        >
            <span class="absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-seafoam/70 to-transparent"></span>
        </span>
        <?php foreach ($options as $opt) :
            $opt_id = (string) ($opt['id'] ?? '');
            $opt_label = (string) ($opt['label'] ?? '');
            $opt_href = isset($opt['href']) && is_string($opt['href']) && $opt['href'] !== '' ? $opt['href'] : '';
            $is_active = $opt_id === $active_id;
            $item_classes = 'relative z-10 inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-semibold tracking-[0.01em] transition-colors duration-200 ask-press '
                . $pad_class . ' '
                . ($is_active ? 'bg-gradient-to-br from-petrol-dark via-[#265D6F] to-ask-ink text-white' : 'text-ask-muted hover:text-ask-ink');
            $data_attr = $attr_name !== '' ? ' ' . esc_attr($attr_name) . '="' . esc_attr($opt_id) . '"' : '';
            if ($opt_href !== '') : ?>
                <a href="<?php echo esc_url($opt_href); ?>" role="tab" aria-selected="<?php echo $is_active ? 'true' : 'false'; ?>" data-ask-tab-item<?php echo $data_attr; ?> class="<?php echo esc_attr($item_classes); ?>"><?php echo esc_html($opt_label); ?></a>
            <?php else : ?>
                <button type="button" role="tab" aria-selected="<?php echo $is_active ? 'true' : 'false'; ?>" data-ask-tab-item<?php echo $data_attr; ?> class="<?php echo esc_attr($item_classes); ?>"><?php echo esc_html($opt_label); ?></button>
            <?php endif;
        endforeach; ?>
    </div>
    <?php
}
