<?php
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Create base pages and set the artikel permalink structure when the theme is activated.
 */
function ask_theme_activate(): void {
    $pages = [
        'katalog' => 'Katalog Properti',
        'titip-jual' => 'Titip Jual / Sewa',
        'tentang-kami' => 'Tentang Kami',
        'kontak' => 'FAQ & Kontak',
        'faq' => 'FAQ',
        'artikel' => 'Artikel & Panduan',
    ];
    foreach ($pages as $slug => $title) {
        $existing = get_page_by_path($slug, OBJECT, 'page');
        if ($existing instanceof WP_Post) {
            if ($existing->post_status !== 'publish' && $existing->post_status !== 'trash') {
                wp_update_post(['ID' => $existing->ID, 'post_status' => 'publish']);
            }
            continue;
        }
        wp_insert_post([
            'post_type' => 'page',
            'post_status' => 'publish',
            'post_name' => $slug,
            'post_title' => $title,
            'post_content' => '',
        ]);
    }

    global $wp_rewrite;
    $structure = (string) get_option('permalink_structure');
    if ($structure === '' || $structure === '/%postname%/') {
        $wp_rewrite->set_permalink_structure('/artikel/%postname%/');
    }
    flush_rewrite_rules();
    update_option('ask_theme_rewrite_ver', '2');
}
add_action('after_switch_theme', 'ask_theme_activate');

// One-time rewrite sync after updating CPT with_front/permalink structure on an already-active theme.
add_action('init', function () {
    if (get_option('ask_theme_rewrite_ver') === '2') {
        return;
    }
    global $wp_rewrite;
    $structure = (string) get_option('permalink_structure');
    if ($structure === '' || $structure === '/%postname%/') {
        $wp_rewrite->set_permalink_structure('/artikel/%postname%/');
    }
    flush_rewrite_rules();
    update_option('ask_theme_rewrite_ver', '2');
}, 99);

add_action('template_redirect', function () {
    if (is_page('faq')) {
        wp_safe_redirect(home_url('/kontak/#faq'), 301);
        exit;
    }
}, 1);
