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

/**
 * Resolve the visitor IP. Forwarded headers are only trusted when the request carries the shared
 * proxy secret configured on the frontend (ASK_PROXY_SECRET), preventing IP spoofing on rate limits.
 */
function ask_client_ip(): string {
    $remote = isset($_SERVER['REMOTE_ADDR']) ? trim((string) $_SERVER['REMOTE_ADDR']) : '';
    $secret = '';
    if (defined('ASK_PROXY_SECRET') && is_string(ASK_PROXY_SECRET)) {
        $secret = ASK_PROXY_SECRET;
    } elseif (getenv('ASK_PROXY_SECRET')) {
        $secret = (string) getenv('ASK_PROXY_SECRET');
    }
    if (
        $secret !== ''
        && !empty($_SERVER['HTTP_X_ASK_PROXY_SECRET'])
        && hash_equals($secret, (string) $_SERVER['HTTP_X_ASK_PROXY_SECRET'])
        && !empty($_SERVER['HTTP_X_ASK_CLIENT_IP'])
    ) {
        $candidate = trim((string) $_SERVER['HTTP_X_ASK_CLIENT_IP']);
        if (filter_var($candidate, FILTER_VALIDATE_IP)) {
            return $candidate;
        }
    }
    return $remote !== '' ? $remote : 'unknown';
}

require_once ASK_CORE_DIR . 'includes/cpt-properti.php';
require_once ASK_CORE_DIR . 'includes/settings.php';
require_once ASK_CORE_DIR . 'includes/rest-api.php';
require_once ASK_CORE_DIR . 'includes/admin-api.php';
require_once ASK_CORE_DIR . 'includes/public.php';
require_once ASK_CORE_DIR . 'includes/admin-ui.php';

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
    add_filter('rest_pre_serve_request', function ($value) {
        $req_uri = isset($_SERVER['REQUEST_URI']) ? (string) wp_unslash($_SERVER['REQUEST_URI']) : '';
        $rest_route = isset($_GET['rest_route']) ? (string) wp_unslash($_GET['rest_route']) : '';
        $is_ask_route = str_contains($req_uri, '/wp-json/ask/v1/')
            || str_ends_with($req_uri, '/wp-json/ask/v1')
            || str_starts_with($rest_route, '/ask/v1/');
        if (!$is_ask_route) {
            return $value;
        }

        header('Vary: Origin');
        $request_origin = isset($_SERVER['HTTP_ORIGIN']) ? esc_url_raw(wp_unslash($_SERVER['HTTP_ORIGIN'])) : '';

        if (ask_is_origin_allowed($request_origin)) {
            header('Access-Control-Allow-Origin: ' . untrailingslashit($request_origin));
            header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');
        }

        return $value;
    }, 15);
}, 15);
