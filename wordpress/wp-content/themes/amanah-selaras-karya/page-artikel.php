<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

$items = ask_theme_articles(-1);
$categories = ['Semua'];
foreach ($items as $art) {
    $cat = trim((string) ($art['category'] ?? ''));
    if ($cat !== '' && !in_array($cat, $categories, true)) {
        $categories[] = $cat;
    }
}
$wa = ask_theme_setting('whatsapp_number');
$wa_url = $wa !== '' ? ask_theme_whatsapp($wa, 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai panduan pembelian properti, legalitas, atau KPR.') : '';
?>
<div class="overflow-x-clip bg-canvas" data-ask-articles-root>
    <!-- 1. Centered Editorial Hero + Curved Architectural Showcase Window -->
    <section class="pb-4 pt-8 sm:pt-12">
        <div class="mx-auto mb-5 max-w-3xl px-5 text-center sm:mb-6 sm:px-6">
            <h1 class="text-balance leading-[1.06] text-ask-ink">
                <span class="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[60px]">Pusat Informasi</span>
                <span class="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">Artikel, Tips KPR &amp; Wawasan Properti</span>
            </h1>
            <p class="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-ask-muted sm:text-sm">
                Panduan praktis sebelum membeli rumah, memeriksa legalitas SHM/AJB, hingga memilih properti hunian dan komersial secara cermat.
            </p>
        </div>

        <!-- Organic Curved Architectural Showcase Window -->
        <div class="relative w-full">
            <div class="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 sm:h-24" style="background: linear-gradient(to bottom, #FFF7F5 0%, rgba(255, 247, 245, 0.72) 30%, rgba(255, 247, 245, 0) 100%);" aria-hidden="true"></div>
            <svg viewBox="0 0 1440 72" preserveAspectRatio="none" class="pointer-events-none absolute -top-px left-0 z-10 h-8 w-full sm:h-14" aria-hidden="true">
                <path d="M0,0 L1440,0 L1440,22 C1160,72 880,58 720,44 C540,30 260,68 0,26 Z" fill="#FFF7F5" fill-opacity="0.45"></path>
                <path d="M0,0 L1440,0 L1440,12 C1140,56 880,40 720,28 C540,16 260,52 0,16 Z" fill="#FFF7F5"></path>
            </svg>

            <div class="relative h-56 w-full overflow-hidden sm:h-72 lg:h-[320px]">
                <img src="<?php echo esc_url(ask_theme_image('/images/ask-kavling.jpg')); ?>" alt="Kawasan properti dan panduan edukasi PT Amanah Selaras Karya" width="1440" height="600" fetchpriority="high" class="h-full w-full object-cover object-center">
                <div class="absolute inset-0 bg-gradient-to-b from-petrol-dark/35 via-ask-ink/30 to-ask-ink/60" aria-hidden="true"></div>
            </div>

            <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20" style="background: linear-gradient(to top, #FFF7F5 0%, rgba(255,247,245,0.5) 45%, rgba(255,247,245,0) 100%);" aria-hidden="true"></div>
        </div>

        <!-- 2. Floating Filter & Search Card -->
        <div class="relative z-20 mx-auto -mt-20 max-w-6xl px-4 sm:-mt-24 sm:px-6 lg:px-8">
            <div class="space-y-4 rounded-[24px] border border-[#EAE2DE] bg-surface p-4 shadow-xl shadow-ask-ink/8 sm:p-6">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="no-scrollbar min-w-0 max-w-full overflow-x-auto pb-0.5">
                        <?php
                        ask_theme_sliding_tabs(
                            array_map(fn($cat) => ['id' => $cat, 'label' => $cat], $categories),
                            'Semua',
                            ['ariaLabel' => 'Filter kategori artikel', 'size' => 'sm', 'attr' => 'data-ask-art-cat']
                        );
                        ?>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" data-ask-art-reset style="display:none;" class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-crimson hover:bg-[#FFF0EF] ask-press">
                            <?php echo ask_theme_icon('rotate-ccw', 'h-3.5 w-3.5'); ?>
                            <span>Reset</span>
                        </button>

                        <a href="<?php echo esc_url(home_url('/kontak/#faq')); ?>" class="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-ask-border bg-canvas px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">
                            <span>Lihat FAQ</span>
                            <?php echo ask_theme_icon('arrow-right', 'h-3.5 w-3.5 text-petrol'); ?>
                        </a>
                    </div>
                </div>

                <div class="relative">
                    <?php echo ask_theme_icon('search', 'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol'); ?>
                    <input
                        type="search"
                        data-ask-art-search
                        placeholder="Cari artikel berdasarkan topik, mis. KPR, SHM, survei lokasi..."
                        aria-label="Cari artikel properti"
                        class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-11 pr-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"
                    >
                </div>
            </div>
        </div>
    </section>

    <!-- 3. Articles Grid & Bottom CTA -->
    <section class="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-20">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p class="text-xs font-medium text-ask-muted sm:text-sm">
                Menampilkan
                <strong class="tabular-nums text-ask-ink" data-ask-art-count><?php echo esc_html((string) count($items)); ?></strong>
                dari
                <strong class="tabular-nums text-ask-ink"><?php echo esc_html((string) count($items)); ?></strong>
                artikel
                <span data-ask-art-cat-wrap style="display:none;">
                    dalam kategori
                    <strong class="text-petrol-dark" data-ask-art-cat-label></strong>
                </span>
            </p>
        </div>

        <div data-ask-art-empty role="status" style="<?php echo empty($items) ? '' : 'display:none;'; ?>" class="flex flex-col items-center justify-center rounded-[28px] border border-[#EAE2DE] bg-surface px-6 py-14 text-center ask-page-enter">
            <span class="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-seafoam-soft text-petrol">
                <?php echo ask_theme_icon('search-x', 'h-6 w-6'); ?>
            </span>
            <h2 class="font-display text-2xl font-bold text-ask-ink"><?php echo empty($items) ? 'Belum Ada Artikel' : 'Artikel Tidak Ditemukan'; ?></h2>
            <p class="mt-2 max-w-md text-sm leading-relaxed text-ask-muted">
                <?php echo empty($items) ? 'Artikel edukasi akan tampil di sini setelah dipublikasikan melalui WordPress CMS.' : 'Belum ada artikel yang cocok dengan kata kunci atau kategori yang dipilih.'; ?>
            </p>
            <?php if (!empty($items)) : ?>
                <button type="button" data-ask-art-reset class="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-ask-ink px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-petrol-dark ask-press">Tampilkan Semua Artikel</button>
            <?php endif; ?>
        </div>

        <?php if (!empty($items)) : ?>
            <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" data-ask-art-grid>
                <?php foreach ($items as $idx => $article) :
                    $art_title = (string) ($article['title'] ?? '');
                    $art_excerpt = (string) ($article['excerpt'] ?? '');
                    $art_cat = trim((string) ($article['category'] ?? '')) ?: 'Panduan Properti';
                    $art_cover = ask_theme_image((string) ($article['coverUrl'] ?? ''));
                    $art_url = home_url('/artikel/' . (string) ($article['slug'] ?? '') . '/');
                    $art_date = ask_theme_date_long((string) ($article['publishedAt'] ?? ''));
                    $search_blob = mb_strtolower($art_title . ' ' . $art_excerpt . ' ' . $art_cat, 'UTF-8');
                    ?>
                    <article
                        data-ask-art-card
                        data-cat="<?php echo esc_attr($art_cat); ?>"
                        data-search="<?php echo esc_attr($search_blob); ?>"
                        style="animation-delay: <?php echo esc_attr((string) (min($idx, 8) * 45)); ?>ms;"
                        class="group flex flex-col rounded-[22px] border border-[#EAE2DE] bg-surface p-2.5 ask-card-enter transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06]"
                    >
                        <a href="<?php echo esc_url($art_url); ?>" class="relative block aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-seafoam-soft" aria-label="Baca artikel <?php echo esc_attr($art_title); ?>">
                            <?php if ($art_cover !== '') : ?>
                                <img src="<?php echo esc_url($art_cover); ?>" alt="<?php echo esc_attr($art_title); ?>" width="640" height="400" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]">
                            <?php else : ?>
                                <div class="flex h-full w-full flex-col items-center justify-center gap-2 text-ask-muted">
                                    <?php echo ask_theme_icon('book-open', 'h-8 w-8'); ?>
                                    <span class="text-xs font-medium">Sampul artikel</span>
                                </div>
                            <?php endif; ?>
                            <span class="pointer-events-none absolute left-3 top-3 rounded-full bg-ask-ink/70 px-3 py-1 text-[11px] font-semibold text-white"><?php echo esc_html($art_cat); ?></span>
                        </a>

                        <div class="flex flex-1 flex-col px-2 pb-1.5 pt-3.5">
                            <div class="flex items-start justify-between gap-3">
                                <div class="min-w-0">
                                    <?php if ($art_date !== '') : ?>
                                        <p class="mb-1 text-[11px] font-medium tabular-nums text-ask-muted"><?php echo esc_html($art_date); ?></p>
                                    <?php endif; ?>
                                    <h2 class="font-display text-[17px] font-semibold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
                                        <a href="<?php echo esc_url($art_url); ?>" class="hover:underline focus-visible:underline"><?php echo esc_html($art_title); ?></a>
                                    </h2>
                                </div>

                                <a href="<?php echo esc_url($art_url); ?>" aria-label="Buka artikel <?php echo esc_attr($art_title); ?>" class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ask-border text-ask-ink group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn">
                                    <?php echo ask_theme_icon('arrow-up-right', 'h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5'); ?>
                                </a>
                            </div>

                            <p class="mt-2.5 flex-1 text-xs leading-relaxed text-ask-muted sm:text-sm"><?php echo esc_html($art_excerpt); ?></p>

                            <div class="mt-4 border-t border-[#F0EAE7] pt-3">
                                <a href="<?php echo esc_url($art_url); ?>" class="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-petrol hover:text-petrol-dark">
                                    <span>Baca Selengkapnya</span>
                                    <?php echo ask_theme_icon('arrow-right', 'h-3.5 w-3.5'); ?>
                                </a>
                            </div>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <!-- 4. Deep-Teal Bottom CTA Banner -->
        <div class="relative mt-16 flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-petrol-dark p-8 text-white sm:p-10 lg:flex-row lg:items-center">
            <div class="max-w-xl">
                <p class="mb-1 font-editorial text-2xl text-seafoam sm:text-3xl">Butuh Panduan Lebih Spesifik?</p>
                <h2 class="font-display text-xl font-bold leading-snug sm:text-2xl">Konsultasikan rencana beli, sewa, KPR, atau pengecekan legalitas bersama tim kami.</h2>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-3">
                <?php if ($wa_url !== '') : ?>
                    <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                        <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                        <span>Konsultasi WA</span>
                    </a>
                <?php else : ?>
                    <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                        <span>Hubungi Tim Kami</span>
                    </a>
                <?php endif; ?>
                <a href="<?php echo esc_url(home_url('/katalog/')); ?>" class="inline-flex min-h-12 items-center whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-5 text-xs font-semibold text-white hover:bg-white/25 ask-press">Lihat Katalog Properti</a>
            </div>
        </div>
    </section>
</div>
<?php
get_footer();
