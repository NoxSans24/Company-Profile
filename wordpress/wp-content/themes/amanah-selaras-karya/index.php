<?php
if (!defined('ABSPATH')) {
    exit;
}

if (is_home()) {
    require __DIR__ . '/page-artikel.php';
    return;
}

get_header();
?>
<div class="overflow-x-clip bg-canvas">
    <section class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <?php if (have_posts()) : ?>
            <div class="space-y-6">
                <?php while (have_posts()) : the_post(); ?>
                    <article class="rounded-[26px] border border-[#EAE2DE] bg-surface p-6 shadow-sm sm:p-8">
                        <h2 class="font-display text-2xl font-bold text-ask-ink">
                            <a href="<?php the_permalink(); ?>" class="hover:text-petrol hover:underline"><?php the_title(); ?></a>
                        </h2>
                        <div class="mt-3 text-sm leading-relaxed text-[#425A63]">
                            <?php the_excerpt(); ?>
                        </div>
                        <a href="<?php the_permalink(); ?>" class="mt-4 inline-flex min-h-10 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-petrol hover:text-petrol-dark">
                            <span>Baca Selengkapnya</span>
                            <?php echo ask_theme_icon('arrow-right', 'h-3.5 w-3.5'); ?>
                        </a>
                    </article>
                <?php endwhile; ?>
            </div>
        <?php else : ?>
            <div class="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center text-center">
                <p class="font-editorial text-2xl text-petrol">Amanah Selaras Karya</p>
                <h1 class="mt-2 font-display text-3xl font-semibold text-ask-ink">Belum Ada Konten</h1>
                <p class="mt-3 text-sm text-ask-muted">Konten yang Anda cari belum tersedia saat ini.</p>
                <a href="<?php echo esc_url(home_url('/')); ?>" class="mt-6 inline-flex min-h-11 items-center rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press">Kembali ke Beranda</a>
            </div>
        <?php endif; ?>
    </section>
</div>
<?php
get_footer();
