<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

while (have_posts()) :
    the_post();
    $post = get_post();
    if (function_exists('ask_format_article') && $post instanceof WP_Post) {
        $article = ask_format_article($post);
    } else {
        $cats = get_the_category($post->ID);
        $article = [
            'title' => html_entity_decode(get_the_title($post), ENT_QUOTES, 'UTF-8'),
            'content' => wp_kses_post(apply_filters('the_content', $post->post_content)),
            'category' => !empty($cats) ? $cats[0]->name : 'Panduan Properti',
            'coverUrl' => get_the_post_thumbnail_url($post->ID, 'large') ?: '',
            'publishedAt' => get_the_date('c', $post),
        ];
    }
    $wa = ask_theme_setting('whatsapp_number');
    $wa_url = $wa !== ''
        ? ask_theme_whatsapp($wa, sprintf('Halo Amanah Selaras Karya, saya baru membaca artikel "%s" dan ingin berkonsultasi mengenai properti.', $article['title']))
        : '';
    ?>
    <article class="bg-canvas pb-16 pt-8 sm:pt-12">
        <div class="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div>
                <a href="<?php echo esc_url(home_url('/artikel/')); ?>" class="group inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-petrol hover:text-petrol-dark">
                    <span class="flex h-9 w-9 items-center justify-center rounded-full border border-ask-border bg-surface group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn">
                        <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                    </span>
                    <span>Kembali ke Daftar Artikel</span>
                </a>

                <div class="mt-5 flex flex-wrap items-center gap-3 text-xs text-ask-muted">
                    <span class="rounded-full bg-seafoam-soft px-3 py-1 font-semibold text-petrol-dark"><?php echo esc_html((string) $article['category']); ?></span>
                    <span><?php echo esc_html(ask_theme_date_long((string) $article['publishedAt'])); ?></span>
                </div>

                <h1 class="mt-4 font-display text-3xl font-bold leading-tight text-ask-ink sm:text-4xl"><?php echo esc_html((string) $article['title']); ?></h1>
            </div>

            <?php if (!empty($article['coverUrl'])) : ?>
                <div class="aspect-[16/9] overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-seafoam-soft shadow-sm">
                    <img src="<?php echo esc_url(ask_theme_image((string) $article['coverUrl'])); ?>" alt="<?php echo esc_attr((string) $article['title']); ?>" width="960" height="540" fetchpriority="high" referrerpolicy="no-referrer" class="h-full w-full object-cover">
                </div>
            <?php endif; ?>

            <div class="prose max-w-none space-y-4 rounded-[26px] border border-[#EAE2DE] bg-surface p-6 text-sm leading-[1.85] text-[#364D56] sm:p-10 sm:text-base">
                <?php echo wp_kses_post((string) $article['content']); ?>
            </div>

            <div class="flex flex-col justify-between gap-5 rounded-[28px] bg-petrol-dark p-7 text-white sm:flex-row sm:items-center sm:p-9">
                <div>
                    <p class="font-editorial text-2xl text-seafoam">Konsultasi Lanjutan</p>
                    <h2 class="mt-0.5 font-display text-xl font-bold sm:text-2xl">Masih memiliki pertanyaan terkait topik ini?</h2>
                    <p class="mt-1.5 text-xs text-white/80 sm:text-sm">Diskusikan kebutuhan pembelian, sewa, KPR, atau titip jual properti bersama tim kami.</p>
                </div>
                <?php if ($wa_url !== '') : ?>
                    <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                        <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                        <span>Tanya Tim Kami via WA</span>
                    </a>
                <?php else : ?>
                    <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">Hubungi Tim Kami</a>
                <?php endif; ?>
            </div>
        </div>
    </article>
    <?php
endwhile;

get_footer();
