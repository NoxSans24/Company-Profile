<?php
/**
 * Plugin Name: Amanah Selaras Karya Core (Headless CMS)
 * Description: Custom Post Types (Properti, FAQ, Inquiry), pengaturan bisnis, dan REST API namespace ask/v1 untuk frontend React headless Amanah Selaras Karya.
 * Version: 1.0.0
 * Author: Amanah Selaras Karya
 * Requires PHP: 8.1
 */

if (!defined('ABSPATH')) {
    exit;
}

define('ASK_CORE_VERSION', '1.0.0');
define('ASK_CORE_DIR', plugin_dir_path(__FILE__));

require_once ASK_CORE_DIR . 'includes/cpt-properti.php';
require_once ASK_CORE_DIR . 'includes/settings.php';
require_once ASK_CORE_DIR . 'includes/rest-api.php';
require_once ASK_CORE_DIR . 'includes/admin-api.php';

register_activation_hook(__FILE__, function () {
    ask_register_post_types();
    flush_rewrite_rules();
});

register_deactivation_hook(__FILE__, function () {
    flush_rewrite_rules();
});

/**
 * Configure CORS headers for the headless React frontend on /wp-json/ask/v1/* routes.
 */
add_action('rest_api_init', function () {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function ($value) {
        $allowed_origin = ask_get_allowed_origin();
        $request_origin = isset($_SERVER['HTTP_ORIGIN']) ? esc_url_raw(wp_unslash($_SERVER['HTTP_ORIGIN'])) : '';

        if ($allowed_origin !== '' && $request_origin === $allowed_origin) {
            header('Access-Control-Allow-Origin: ' . $allowed_origin);
            header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');
            header('Vary: Origin');
        }

        return $value;
    });
}, 15);
