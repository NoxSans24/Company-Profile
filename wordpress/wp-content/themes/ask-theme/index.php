<?php
/**
 * Main Template (Hybrid WordPress + React SPA)
 *
 * Menyediakan #root untuk mount React SPA serta konten SEO fallback (sr-only)
 * yang otomatis digantikan oleh React saat bundle dimuat.
 */

if (!defined('ABSPATH')) {
    exit;
}

get_header();

$ask_config = ask_get_runtime_config();
$ask_settings = $ask_config['settings'] ?? [];
$ask_content = is_array($ask_settings['siteContent'] ?? null) ? $ask_settings['siteContent'] : [];

$hero_headline = !empty($ask_content['heroHeadline']) ? $ask_content['heroHeadline'] : 'Temukan & Pasarkan Properti dengan Amanah dan Profesional';
$hero_subtitle = !empty($ask_content['heroSubtitle']) ? $ask_content['heroSubtitle'] : 'Pendampingan menyeluruh untuk jual, beli, dan sewa rumah, tanah kavling, ruko, serta properti komersial.';
?>

<div id="root">
    <main id="main-content" class="flex min-h-screen flex-1 items-center justify-center bg-canvas px-4">
        <div class="text-center">
            <p class="text-sm font-medium text-ask-muted">Memuat Amanah Selaras Karya...</p>
            <h1 class="sr-only"><?php echo esc_html($hero_headline); ?></h1>
            <p class="sr-only"><?php echo esc_html($hero_subtitle); ?></p>
        </div>
    </main>
</div>

<?php
get_footer();
