<?php
/**
 * Header Template (Hybrid WordPress + React SPA)
 */

if (!defined('ABSPATH')) {
    exit;
}

$ask_meta = ask_get_route_meta();
$ask_config = ask_get_runtime_config();
$ask_canonical = home_url(ask_get_current_relative_path());
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo esc_html($ask_meta['title']); ?></title>
    <meta name="description" content="<?php echo esc_attr($ask_meta['description']); ?>">
    <meta name="robots" content="<?php echo esc_attr($ask_meta['robots']); ?>">
    <link rel="canonical" href="<?php echo esc_url($ask_canonical); ?>">
    <link rel="icon" type="image/png" href="<?php echo esc_url(home_url('/images/logo-ask-icon.png')); ?>">
    <meta property="og:type" content="website">
    <meta property="og:title" content="<?php echo esc_attr($ask_meta['title']); ?>">
    <meta property="og:description" content="<?php echo esc_attr($ask_meta['description']); ?>">
    <meta property="og:image" content="<?php echo esc_url($ask_meta['image']); ?>">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <script>
        window.__ASK_WP_CONFIG__ = <?php echo wp_json_encode($ask_config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP); ?>;
    </script>
    <?php wp_head(); ?>
    <?php if (is_admin_bar_showing()) : ?>
    <style>
        @media (min-width: 783px) {
            body.admin-bar header.sticky { top: 32px; }
            body.admin-bar [data-ask-mobile-drawer] { padding-top: 32px; }
        }
        @media (min-width: 601px) and (max-width: 782px) {
            body.admin-bar header.sticky { top: 46px; }
            body.admin-bar [data-ask-mobile-drawer] { padding-top: 46px; }
        }
        @media (max-width: 600px) {
            body.admin-bar [data-ask-mobile-drawer] { padding-top: 46px; }
        }
    </style>
    <?php endif; ?>
</head>
<body <?php body_class('flex min-h-screen flex-col bg-canvas text-ask-ink antialiased selection:bg-seafoam/40 selection:text-ask-ink'); ?>>
<?php wp_body_open(); ?>
