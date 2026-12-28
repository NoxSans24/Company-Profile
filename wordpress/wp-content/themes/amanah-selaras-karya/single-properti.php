<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

while (have_posts()) :
    the_post();
    if (!function_exists('ask_format_property')) {
        ?>
        <section class="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
            <p class="font-editorial text-2xl text-petrol">Amanah Selaras Karya</p>
            <h1 class="mt-2 font-display text-3xl font-semibold text-ask-ink">Detail Properti Belum Tersedia</h1>
            <p class="mt-3 text-sm text-ask-muted">Plugin inti Amanah Selaras Karya belum aktif. Silakan aktifkan plugin untuk menampilkan detail properti.</p>
            <a href="<?php echo esc_url(home_url('/')); ?>" class="mt-6 inline-flex min-h-11 items-center rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press">Kembali ke Beranda</a>
        </section>
        <?php
        continue;
    }
    $property = ask_format_property(get_post());
    $slug = (string) $property['slug'];
    $title = (string) $property['title'];
    $gallery = array_map(function ($img) {
        if (is_array($img) && isset($img['url'])) {
            $img['url'] = ask_theme_image((string) $img['url']);
        }
        return $img;
    }, is_array($property['gallery'] ?? null) ? $property['gallery'] : []);
    $image_count = count($gallery);
    $wa_setting = ask_theme_setting('whatsapp_number');
    $wa_number = trim((string) $property['whatsappNumber']) !== '' ? trim((string) $property['whatsappNumber']) : $wa_setting;
    $price_value = (int) ($property['harga'] ?? 0);
    $status_label = match ((string) $property['status']) {
        'terjual' => 'Terjual',
        'tersewa' => 'Tersewa',
        'siap_huni' => 'Siap Huni',
        default => 'Tersedia',
    };
    $legal_clean = preg_replace('/^\[CONTOH\]\s*/i', '', (string) $property['legalitasTerverifikasi']);
    $wa_message = sprintf(
        'Halo Amanah Selaras Karya, saya tertarik dengan properti "%s" (%s) seharga %s. Mohon informasi lebih lanjut dan jadwal survei lokasi.',
        $title,
        $property['lokasi'] !== '' ? $property['lokasi'] : $slug,
        ask_theme_rupiah($price_value > 0 ? $price_value : null)
    );
    $wa_url = $wa_number !== '' ? ask_theme_whatsapp($wa_number, $wa_message) : '';
    $show_kpr = !empty($property['enableKpr']) && $property['tujuan'] !== 'sewa' && $price_value > 0;
    $current_url = get_permalink();
    $notice = function_exists('ask_public_form_notice') ? ask_public_form_notice() : null;
    if ($notice && isset($_GET['ask_code']) && sanitize_key((string) $_GET['ask_code']) === 'newsletter_ok') {
        $notice = null;
    }
    $related = [];
    if (function_exists('ask_public_query_properties')) {
        $rel = ask_public_query_properties(['per_page' => 7, 'page' => 1, 'sort' => 'terbaru']);
        foreach ($rel['items'] as $item) {
            if ((int) ($item['id'] ?? 0) === (int) $property['id']) {
                continue;
            }
            $related[] = $item;
            if (count($related) >= 3) {
                break;
            }
        }
    }
    $saved = false;
    $privacy = ask_theme_setting('privacy_notice');
    $display_rupiah = ask_theme_rupiah($price_value > 0 ? $price_value : null);
    $brosur = (string) $property['brochureUrl'];
    $peta = trim((string) $property['petaEmbedUrl']);
    if ($peta !== '' && !preg_match('#^https://(www\.)?(google\.[a-z.]+/maps|maps\.google\.com|www\.google\.com/maps)#i', $peta)) {
        $peta = '';
    }
    ?>

    <div class="overflow-x-clip bg-canvas pb-24 lg:pb-0" data-ask-property data-slug="<?php echo esc_attr($slug); ?>">
        <!-- Desktop Top Utility Strip -->
        <div class="mx-auto hidden max-w-7xl items-center justify-between gap-6 px-8 pb-5 pt-7 lg:flex">
            <div class="flex items-center gap-4">
                <a href="<?php echo esc_url(home_url('/katalog/')); ?>" class="group inline-flex min-h-11 items-center gap-2.5 text-xs font-semibold text-ask-ink hover:text-crimson ask-press">
                    <span class="flex h-10 w-10 items-center justify-center rounded-full border border-ask-border bg-surface transition-colors group-hover:border-crimson">
                        <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                    </span>
                    <span>Kembali ke Katalog</span>
                </a>
            </div>
            <div class="flex items-center gap-2.5">
                <?php if ($brosur !== '') : ?>
                    <a href="<?php echo esc_url($brosur); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex h-11 items-center gap-2 rounded-full border border-petrol bg-petrol px-4 text-xs font-semibold text-white hover:bg-petrol-dark ask-press">
                        <?php echo ask_theme_icon('download', 'h-3.5 w-3.5'); ?>
                        <span>Brosur PDF</span>
                    </a>
                <?php endif; ?>
                <button type="button" data-ask-share class="inline-flex h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">
                    <?php echo ask_theme_icon('share', 'h-3.5 w-3.5 text-petrol'); ?>
                    <span data-ask-share-label>Bagikan</span>
                </button>
                <?php if ($image_count > 1) : ?>
                    <button type="button" data-ask-open-gallery class="inline-flex h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">
                        <span class="tabular-nums">Semua Foto (<?php echo esc_html((string) $image_count); ?>)</span>
                    </button>
                <?php endif; ?>
                <button type="button" data-ask-save="<?php echo esc_attr($slug); ?>" aria-pressed="false" class="ask-detail-save inline-flex h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">
                    <?php echo ask_theme_icon('bookmark', 'h-3.5 w-3.5'); ?>
                    <span data-ask-save-label>Simpan Unit</span>
                </button>
            </div>
        </div>

        <!-- 1A. Mobile Gallery -->
        <section class="lg:hidden" data-ask-prop-gallery>
            <div data-ask-mobile-gallery-stage class="relative aspect-[4/3] w-full touch-pan-y select-none overflow-hidden bg-ask-ink sm:aspect-[16/10]">
                <?php if ($image_count > 0) : ?>
                    <button type="button" data-ask-open-lightbox class="block h-full w-full" aria-label="Perbesar foto properti">
                        <img data-ask-gallery-main src="<?php echo esc_url((string) $gallery[0]['url']); ?>" alt="<?php echo esc_attr((string) (($gallery[0]['alt'] ?? '') !== '' ? $gallery[0]['alt'] : $title . ' - foto 1')); ?>" width="<?php echo esc_attr((string) ($gallery[0]['width'] ?? 1200)); ?>" height="<?php echo esc_attr((string) ($gallery[0]['height'] ?? 800)); ?>" fetchpriority="high" referrerpolicy="no-referrer" class="pointer-events-none h-full w-full object-cover">
                    </button>
                <?php else : ?>
                    <div class="flex h-full flex-col items-center justify-center gap-2 text-white/75">
                        <?php echo ask_theme_icon('building-2', 'h-10 w-10'); ?>
                        <span class="text-sm">Foto properti belum tersedia</span>
                    </div>
                <?php endif; ?>

                <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-ask-ink/40 via-transparent to-ask-ink/50" aria-hidden="true"></div>

                <div class="absolute left-3.5 right-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
                    <a href="<?php echo esc_url(home_url('/katalog/')); ?>" aria-label="Kembali ke katalog" class="flex h-11 w-11 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-md ask-press">
                        <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                    </a>
                    <div class="flex items-center gap-2">
                        <button type="button" data-ask-share aria-label="Bagikan tautan properti" class="flex h-11 w-11 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-md ask-press">
                            <?php echo ask_theme_icon('share', 'h-4 w-4'); ?>
                        </button>
                        <button type="button" data-ask-save="<?php echo esc_attr($slug); ?>" aria-label="Simpan unit" aria-pressed="false" class="ask-detail-save-mobile flex h-11 w-11 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-md ask-press">
                            <?php echo ask_theme_icon('bookmark', 'h-4 w-4'); ?>
                        </button>
                    </div>
                </div>

                <?php if ($image_count > 1) : ?>
                    <button type="button" data-ask-gallery-prev aria-label="Foto sebelumnya" class="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/85 text-ask-ink shadow-sm ask-press">
                        <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                    </button>
                    <button type="button" data-ask-gallery-next aria-label="Foto berikutnya" class="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/85 text-ask-ink shadow-sm ask-press">
                        <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                    </button>
                <?php endif; ?>

                <div class="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
                    <span class="rounded-full bg-ask-ink/70 px-3 py-1 text-[11px] font-semibold text-white">
                        <?php echo esc_html(($property['tujuan'] === 'sewa' ? 'Disewa' : 'Dijual') . ' · ' . $status_label); ?>
                    </span>
                    <?php if ($image_count > 1) : ?>
                        <button type="button" data-ask-open-gallery class="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface/92 px-3 py-1 text-[11px] font-semibold tabular-nums text-ask-ink shadow-sm ask-press">
                            <span><span data-ask-photo-pos>1</span>/<?php echo esc_html((string) $image_count); ?></span>
                        </button>
                    <?php endif; ?>
                </div>
            </div>

            <?php if ($image_count > 1) : ?>
                <div class="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-1 pt-3">
                    <?php foreach ($gallery as $i => $img) : ?>
                        <button type="button" data-ask-gallery-thumb="<?php echo esc_attr((string) $i); ?>" aria-label="Pilih foto <?php echo esc_attr((string) ($i + 1)); ?>" class="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all <?php echo $i === 0 ? 'scale-[1.03] border-crimson opacity-100' : 'border-transparent opacity-65'; ?>">
                            <img src="<?php echo esc_url((string) $img['url']); ?>" alt="" width="120" height="90" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover">
                        </button>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </section>

        <!-- 1B. Desktop Stage -->
        <section class="mx-auto hidden max-w-7xl px-8 lg:block" data-ask-prop-gallery>
            <div class="group relative h-[460px] overflow-hidden rounded-[32px] bg-ask-ink shadow-2xl shadow-ask-ink/12 xl:h-[520px]">
                <?php if ($image_count > 0) : ?>
                    <button type="button" data-ask-open-lightbox aria-label="Perbesar foto properti" class="absolute inset-0 block h-full w-full cursor-zoom-in">
                        <img data-ask-gallery-main src="<?php echo esc_url((string) $gallery[0]['url']); ?>" alt="<?php echo esc_attr((string) (($gallery[0]['alt'] ?? '') !== '' ? $gallery[0]['alt'] : $title . ' - foto 1')); ?>" width="<?php echo esc_attr((string) ($gallery[0]['width'] ?? 1400)); ?>" height="<?php echo esc_attr((string) ($gallery[0]['height'] ?? 900)); ?>" fetchpriority="high" referrerpolicy="no-referrer" class="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]">
                    </button>
                <?php else : ?>
                    <div class="flex h-full flex-col items-center justify-center gap-2 text-white/75">
                        <?php echo ask_theme_icon('building-2', 'h-12 w-12'); ?>
                        <span class="text-sm">Foto properti belum tersedia</span>
                    </div>
                <?php endif; ?>

                <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-ask-ink/25 via-transparent to-ask-ink/55" aria-hidden="true"></div>

                <div class="pointer-events-none absolute left-6 right-6 top-6 z-10 flex items-center justify-between gap-4">
                    <span class="rounded-full border border-white/25 bg-ask-ink/60 px-4 py-1.5 text-xs font-semibold text-white">
                        <?php echo esc_html(($property['tujuan'] === 'sewa' ? 'Disewa' : 'Dijual') . ' · ' . $status_label . ($legal_clean !== '' ? ' · ' . $legal_clean : '')); ?>
                    </span>
                    <?php if ($image_count > 1) : ?>
                        <span class="rounded-full border border-white/25 bg-ask-ink/60 px-3.5 py-1.5 text-xs font-semibold tabular-nums text-white"><span data-ask-photo-num>01</span> / <?php echo esc_html(str_pad((string) $image_count, 2, '0', STR_PAD_LEFT)); ?></span>
                    <?php endif; ?>
                </div>

                <?php if ($image_count > 1) : ?>
                    <button type="button" data-ask-gallery-prev aria-label="Foto sebelumnya" class="absolute left-6 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-lg hover:bg-crimson hover:text-white ask-arrow-btn">
                        <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                    </button>
                    <button type="button" data-ask-gallery-next aria-label="Foto berikutnya" class="absolute right-6 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-lg hover:bg-crimson hover:text-white ask-arrow-btn">
                        <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                    </button>
                    <div class="absolute bottom-5 left-1/2 z-10 flex max-w-[calc(100%-3rem)] -translate-x-1/2 items-center gap-2 rounded-[22px] border border-white/25 bg-ask-ink/70 p-2 shadow-2xl">
                        <div class="no-scrollbar flex items-center gap-2 overflow-x-auto">
                            <?php foreach ($gallery as $i => $img) : ?>
                                <button type="button" data-ask-gallery-thumb="<?php echo esc_attr((string) $i); ?>" aria-label="Tampilkan foto <?php echo esc_attr((string) ($i + 1)); ?>" class="relative h-14 w-20 shrink-0 overflow-hidden rounded-[14px] border-2 transition-all duration-300 <?php echo $i === 0 ? 'scale-[1.04] border-white opacity-100 shadow-md' : 'border-transparent opacity-65 hover:opacity-100'; ?>">
                                    <img src="<?php echo esc_url((string) $img['url']); ?>" alt="" width="160" height="112" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover">
                                </button>
                            <?php endforeach; ?>
                        </div>
                        <div class="mx-0.5 h-9 w-px shrink-0 bg-white/25" aria-hidden="true"></div>
                        <button type="button" data-ask-open-gallery class="inline-flex h-14 shrink-0 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-[14px] bg-surface px-4 text-xs font-bold text-ask-ink transition-colors hover:bg-crimson hover:text-white ask-press">
                            <span class="text-[10px] tabular-nums"><?php echo esc_html((string) $image_count); ?> Foto</span>
                        </button>
                    </div>
                <?php endif; ?>
            </div>
        </section>

        <!-- 2. Main Content -->
        <section class="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-10">
            <div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                <div class="space-y-10 lg:col-span-7">
                    <div>
                        <p class="mb-1 font-editorial text-2xl text-petrol sm:text-3xl">
                            <?php echo esc_html(ask_theme_type_label((string) $property['tipe']) . ($property['lokasi'] !== '' ? ' · ' . $property['lokasi'] : '')); ?>
                        </p>
                        <h1 class="text-balance font-display text-3xl font-bold leading-[1.12] text-ask-ink sm:text-4xl lg:text-[42px]"><?php echo esc_html($title); ?></h1>
                        <?php if ($property['lokasi'] !== '') : ?>
                            <p class="mt-2.5 inline-flex items-start gap-1.5 text-xs text-ask-muted sm:text-sm">
                                <?php echo ask_theme_icon('map-pin', 'mt-0.5 h-4 w-4 shrink-0 text-crimson'); ?>
                                <span><?php echo esc_html((string) $property['lokasi']); ?></span>
                            </p>
                        <?php endif; ?>

                        <div class="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#E8DFDB] pt-4 lg:hidden">
                            <div>
                                <p class="text-[11px] uppercase tracking-wider text-ask-muted">Harga <?php echo esc_html($property['tujuan'] === 'sewa' ? 'Sewa' : 'Penawaran'); ?></p>
                                <p class="mt-0.5 font-display text-3xl font-bold tabular-nums text-crimson"><?php echo esc_html($display_rupiah); ?></p>
                            </div>
                            <?php if ($brosur !== '') : ?>
                                <a href="<?php echo esc_url($brosur); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-petrol px-4 text-xs font-semibold text-white ask-press">
                                    <?php echo ask_theme_icon('download', 'h-3.5 w-3.5'); ?>
                                    <span>Brosur PDF</span>
                                </a>
                            <?php endif; ?>
                        </div>

                        <div class="mt-5 flex flex-wrap items-center gap-2">
                            <?php if (!empty($property['luasTanah'])) : ?>
                                <span class="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink">LT <?php echo esc_html((string) $property['luasTanah']); ?> m²</span>
                            <?php endif; ?>
                            <?php if (!empty($property['luasBangunan'])) : ?>
                                <span class="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink">LB <?php echo esc_html((string) $property['luasBangunan']); ?> m²</span>
                            <?php endif; ?>
                            <?php if (!empty($property['kamarTidur'])) : ?>
                                <span class="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink"><?php echo ask_theme_icon('bed', 'h-3.5 w-3.5 text-petrol'); ?><?php echo esc_html((string) $property['kamarTidur']); ?> KT</span>
                            <?php endif; ?>
                            <?php if (!empty($property['kamarMandi'])) : ?>
                                <span class="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink"><?php echo ask_theme_icon('bath', 'h-3.5 w-3.5 text-petrol'); ?><?php echo esc_html((string) $property['kamarMandi']); ?> KM</span>
                            <?php endif; ?>
                            <?php if (!empty($property['garasi'])) : ?>
                                <span class="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold text-ask-ink"><?php echo ask_theme_icon('car', 'h-3.5 w-3.5 text-petrol'); ?><?php echo esc_html((string) $property['garasi']); ?></span>
                            <?php endif; ?>
                            <?php if ($property['legalitasTerverifikasi'] !== '') : ?>
                                <span class="inline-flex items-center gap-1.5 rounded-full bg-seafoam-soft px-3.5 py-2 text-xs font-semibold text-petrol-dark"><?php echo ask_theme_icon('shield-check', 'h-3.5 w-3.5 text-petrol'); ?><?php echo esc_html((string) $property['legalitasTerverifikasi']); ?></span>
                            <?php endif; ?>
                        </div>
                    </div>

                    <div class="space-y-6 border-t border-[#E6DDD9] pt-8">
                        <?php if ($property['excerpt'] !== '') : ?>
                            <p class="font-editorial text-2xl leading-snug text-petrol sm:text-3xl">&ldquo;<?php echo esc_html((string) $property['excerpt']); ?>&rdquo;</p>
                        <?php endif; ?>
                        <?php if ($property['description'] !== '') : ?>
                            <div class="prose prose-sm max-w-none space-y-3 text-sm leading-[1.85] text-[#425A63] sm:text-[15px]"><?php echo wp_kses_post((string) $property['description']); ?></div>
                        <?php else : ?>
                            <p class="text-sm text-ask-muted">Deskripsi detail belum ditambahkan. Hubungi agen untuk informasi lengkap unit ini.</p>
                        <?php endif; ?>
                        <?php if ($property['kondisi'] !== '') : ?>
                            <div class="rounded-2xl border border-[#EAE2DE] bg-surface p-5">
                                <p class="text-xs font-bold uppercase tracking-wider text-petrol">Catatan Kondisi Fisik</p>
                                <p class="mt-1.5 text-sm leading-relaxed text-ask-ink"><?php echo esc_html((string) $property['kondisi']); ?></p>
                            </div>
                        <?php endif; ?>
                        <?php if (!empty($property['fasilitas'])) : ?>
                            <div>
                                <h2 class="mb-3 font-editorial text-2xl text-petrol">Fasilitas Properti</h2>
                                <ul class="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]">
                                    <?php foreach ($property['fasilitas'] as $idx => $feat) : ?>
                                        <li class="flex items-baseline gap-4 py-3.5 text-sm text-ask-ink">
                                            <span class="w-7 shrink-0 font-editorial text-lg tabular-nums text-crimson"><?php echo esc_html(str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT)); ?></span>
                                            <span class="leading-snug"><?php echo esc_html((string) $feat); ?></span>
                                        </li>
                                    <?php endforeach; ?>
                                </ul>
                            </div>
                        <?php endif; ?>
                    </div>

                    <!-- Tabs -->
                    <div class="space-y-6 pt-2" data-ask-tabs>
                        <div class="no-scrollbar overflow-x-auto pb-1">
                            <?php
                            $prop_tab_options = [
                                ['id' => 'spesifikasi', 'label' => 'Spesifikasi'],
                                ['id' => 'lokasi', 'label' => 'Lokasi & Akses'],
                            ];
                            if ($show_kpr) {
                                $prop_tab_options[] = ['id' => 'kpr', 'label' => 'Simulasi KPR'];
                            }
                            ask_theme_sliding_tabs(
                                $prop_tab_options,
                                'spesifikasi',
                                ['ariaLabel' => 'Informasi teknis properti', 'size' => 'md', 'attr' => 'data-ask-tab']
                            );
                            ?>
                        </div>

                        <div data-ask-tab-panel="spesifikasi" class="ask-page-enter">
                            <div class="grid grid-cols-1 gap-8 sm:grid-cols-2">
                                <div>
                                    <p class="mb-3 font-editorial text-2xl text-petrol">Dimensi &amp; Ruang</p>
                                    <dl class="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]">
                                        <?php
                                        $dims = [
                                            'Luas Tanah' => !empty($property['luasTanah']) ? $property['luasTanah'] . ' m²' : '-',
                                            'Luas Bangunan' => !empty($property['luasBangunan']) ? $property['luasBangunan'] . ' m²' : '-',
                                            'Kamar Tidur' => !empty($property['kamarTidur']) ? $property['kamarTidur'] . ' Kamar' : '-',
                                            'Kamar Mandi' => !empty($property['kamarMandi']) ? $property['kamarMandi'] . ' Kamar' : '-',
                                            'Garasi / Carport' => $property['garasi'] !== '' ? (string) $property['garasi'] : '-',
                                        ];
                                        foreach ($dims as $label => $value) : ?>
                                            <div class="flex items-center justify-between gap-3 py-3 text-sm">
                                                <dt class="text-ask-muted"><?php echo esc_html($label); ?></dt>
                                                <dd class="font-bold tabular-nums text-ask-ink"><?php echo esc_html((string) $value); ?></dd>
                                            </div>
                                        <?php endforeach; ?>
                                    </dl>
                                </div>
                                <div>
                                    <p class="mb-3 font-editorial text-2xl text-crimson">Legalitas &amp; Info Unit</p>
                                    <dl class="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]">
                                        <?php
                                        $legals = [
                                            'Tipe Properti' => ask_theme_type_label((string) $property['tipe']),
                                            'Tujuan Transaksi' => $property['tujuan'] === 'sewa' ? 'Disewa' : 'Dijual',
                                            'Status Unit' => $status_label,
                                            'Legalitas' => $property['legalitasTerverifikasi'] !== '' ? (string) $property['legalitasTerverifikasi'] : 'Konfirmasi dengan agen',
                                            'Kondisi Fisik' => $property['kondisi'] !== '' ? (string) $property['kondisi'] : 'Siap survei lokasi',
                                        ];
                                        foreach ($legals as $label => $value) : ?>
                                            <div class="flex items-center justify-between gap-3 py-3 text-sm">
                                                <dt class="text-ask-muted"><?php echo esc_html($label); ?></dt>
                                                <dd class="text-right font-bold text-ask-ink"><?php echo esc_html((string) $value); ?></dd>
                                            </div>
                                        <?php endforeach; ?>
                                    </dl>
                                </div>
                            </div>
                        </div>

                        <div data-ask-tab-panel="lokasi" style="display:none;" class="ask-page-enter">
                            <div class="space-y-5">
                                <?php if (!empty($property['fasilitasSekitar'])) : ?>
                                    <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <?php foreach ($property['fasilitasSekitar'] as $place) : ?>
                                            <li class="rounded-2xl border border-[#EAE2DE] bg-surface px-4 py-3.5 text-sm text-ask-ink"><?php echo esc_html((string) $place); ?></li>
                                        <?php endforeach; ?>
                                    </ul>
                                <?php endif; ?>
                                <?php if ($peta !== '') : ?>
                                    <div class="aspect-[16/9] w-full overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-seafoam-soft">
                                        <iframe title="Peta lokasi <?php echo esc_attr($title); ?>" src="<?php echo esc_url($peta); ?>" width="800" height="450" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="h-full w-full border-0"></iframe>
                                    </div>
                                <?php else : ?>
                                    <div class="flex flex-col items-start justify-between gap-5 rounded-[26px] bg-petrol-dark p-6 text-white sm:flex-row sm:items-center sm:p-8">
                                        <div>
                                            <p class="font-editorial text-xl text-seafoam">Titik Lokasi Survei</p>
                                            <p class="mt-0.5 font-display text-xl font-bold"><?php echo esc_html($property['lokasi'] !== '' ? (string) $property['lokasi'] : 'Lokasi Terverifikasi'); ?></p>
                                            <p class="mt-1 text-xs text-white/75">Titik koordinat lengkap dibagikan langsung saat penjadwalan survei bersama penasihat kami.</p>
                                        </div>
                                        <?php if ($wa_url !== '') : ?>
                                            <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                                                <?php echo ask_theme_icon('map-pin', 'h-3.5 w-3.5'); ?>
                                                <span>Minta Titik Lokasi</span>
                                            </a>
                                        <?php endif; ?>
                                    </div>
                                <?php endif; ?>
                            </div>
                        </div>

                        <?php if ($show_kpr) : ?>
                            <div data-ask-tab-panel="kpr" style="display:none;" class="ask-page-enter">
                                <div class="space-y-6 rounded-[26px] bg-petrol-dark p-6 text-white sm:p-8" data-ask-kpr data-price="<?php echo esc_attr((string) $price_value); ?>" data-wa="<?php echo esc_attr($wa_number); ?>" data-title="<?php echo esc_attr($title); ?>">
                                    <div class="flex flex-col justify-between gap-3 border-b border-white/15 pb-5 sm:flex-row sm:items-end">
                                        <div>
                                            <p class="font-editorial text-2xl text-seafoam">Estimasi Angsuran / Bulan</p>
                                            <p class="mt-1 font-display text-3xl font-bold tabular-nums text-white sm:text-4xl" data-ask-kpr-monthly><?php echo esc_html(ask_theme_rupiah($price_value)); ?></p>
                                        </div>
                                        <p class="text-xs tabular-nums text-white/80">Pokok: <span data-ask-kpr-principal><?php echo esc_html(ask_theme_rupiah($price_value)); ?></span></p>
                                    </div>
                                    <div class="space-y-4 text-xs sm:text-sm">
                                        <div>
                                            <div class="mb-2 flex justify-between">
                                                <label for="kpr-dp" class="text-white/80">Uang Muka (DP)</label>
                                                <span class="font-bold tabular-nums"><span data-ask-kpr-dp-label>20</span>% · <span data-ask-kpr-dp-amount></span></span>
                                            </div>
                                            <input id="kpr-dp" data-ask-kpr-dp type="range" min="10" max="50" step="5" value="20" class="w-full accent-seafoam">
                                        </div>
                                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <span class="mb-2 block text-white/80">Tenor</span>
                                                <div class="grid grid-cols-5 gap-1.5" data-ask-kpr-tenor>
                                                    <?php foreach ([5, 10, 15, 20, 25] as $yr) : ?>
                                                        <button type="button" data-tenor="<?php echo esc_attr((string) $yr); ?>" class="h-10 rounded-full text-xs font-semibold tabular-nums transition-all ask-press <?php echo $yr === 15 ? 'bg-surface text-petrol-dark' : 'bg-white/10 text-white hover:bg-white/20'; ?>"><?php echo esc_html((string) $yr); ?></button>
                                                    <?php endforeach; ?>
                                                </div>
                                            </div>
                                            <div>
                                                <label for="kpr-rate" class="mb-2 block text-white/80">Estimasi Bunga (% / tahun)</label>
                                                <input id="kpr-rate" data-ask-kpr-rate type="number" min="1" max="15" step="0.1" value="7.5" class="h-10 w-full rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold tabular-nums text-white">
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                                        <p class="text-xs leading-relaxed text-white/75">*Simulasi indikatif dan tidak mengikat. Suku bunga serta persetujuan mengikuti ketentuan bank rekanan.</p>
                                        <?php if ($wa_number !== '') : ?>
                                            <a href="#" data-ask-kpr-wa target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                                                <?php echo ask_theme_icon('message-circle', 'h-3.5 w-3.5'); ?>
                                                <span>Konsultasi KPR</span>
                                                <?php echo ask_theme_icon('arrow-up-right', 'h-3.5 w-3.5'); ?>
                                            </a>
                                        <?php endif; ?>
                                    </div>
                                </div>
                            </div>
                        <?php endif; ?>
                    </div>
                </div>

                <!-- Right Sticky Form -->
                <aside id="form-survei" class="lg:sticky lg:top-24 lg:col-span-5">
                    <div class="space-y-6 rounded-[28px] border border-[#EAE2DE] bg-surface p-6 shadow-xl shadow-ask-ink/8 sm:p-8">
                        <div class="hidden items-start justify-between gap-4 border-b border-[#EFE7E3] pb-5 lg:flex">
                            <div>
                                <p class="font-editorial text-xl text-petrol">Harga <?php echo esc_html($property['tujuan'] === 'sewa' ? 'Sewa' : 'Penawaran'); ?></p>
                                <p class="mt-1.5 font-display text-4xl font-bold leading-none tabular-nums text-crimson"><?php echo esc_html($display_rupiah); ?></p>
                            </div>
                            <span class="shrink-0 rounded-full border border-[#E6DDD9] bg-canvas px-3 py-1 text-xs font-semibold text-ask-muted"><?php echo esc_html($status_label); ?></span>
                        </div>

                        <?php if ($show_kpr) : ?>
                            <button type="button" data-ask-open-kpr class="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#EFE7E3] bg-canvas px-4 py-3.5 text-left transition-colors hover:border-seafoam ask-press">
                                <span class="text-xs text-ask-muted">Estimasi KPR (DP <span data-ask-kpr-dp-label>20</span>%)</span>
                                <span class="text-sm font-bold tabular-nums text-petrol-dark"><span data-ask-kpr-monthly-short><?php echo esc_html($display_rupiah); ?></span> / bln</span>
                            </button>
                        <?php endif; ?>

                        <?php if ($wa_url !== '') : ?>
                            <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-crimson-hover ask-press">
                                <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                                <span>Jadwalkan Survei via WhatsApp</span>
                            </a>
                        <?php endif; ?>

                        <div class="border-t border-[#EFE7E3] pt-5">
                            <h2 class="font-display text-xl font-bold text-ask-ink">Formulir Jadwal Survei</h2>
                            <p class="mt-1 text-xs text-ask-muted">Tinggalkan kontak Anda agar penasihat kami menghubungi untuk jadwal kunjungan lokasi.</p>

                            <?php if ($notice && $notice['type'] === 'success') : ?>
                                <div role="status" class="mt-4 space-y-2 rounded-2xl border border-[#CFE4E2] bg-seafoam-soft p-4 text-sm text-ask-ink ask-page-enter">
                                    <p class="flex items-center gap-2 font-bold text-petrol-dark"><?php echo ask_theme_icon('check-circle', 'h-4 w-4'); ?>Permintaan Terkirim</p>
                                    <p class="text-xs text-ask-muted"><?php echo esc_html($notice['message']); ?></p>
                                </div>
                            <?php else : ?>
                                <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" class="mt-4 space-y-3.5">
                                    <input type="hidden" name="action" value="ask_inquiry">
                                    <input type="hidden" name="jenis" value="survei">
                                    <input type="hidden" name="properti_slug" value="<?php echo esc_attr($slug); ?>">
                                    <input type="hidden" name="redirect_to" value="<?php echo esc_url($current_url . '#form-survei'); ?>">
                                    <?php wp_nonce_field('ask_inquiry_form', 'ask_inquiry_nonce'); ?>
                                    <span aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;">
                                        <label for="survei-website">Website</label>
                                        <input type="text" id="survei-website" name="website" value="" tabindex="-1" autocomplete="off">
                                    </span>
                                    <div>
                                        <label for="survei-nama" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nama Lengkap *</label>
                                        <input id="survei-nama" name="nama" type="text" required minlength="2" maxlength="120" placeholder="Nama Anda" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol">
                                    </div>
                                    <div>
                                        <label for="survei-wa" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nomor WhatsApp *</label>
                                        <input id="survei-wa" name="whatsapp" type="tel" required placeholder="0812xxxxxxxx" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm tabular-nums text-ask-ink focus:border-petrol">
                                    </div>
                                    <div>
                                        <label for="survei-catatan" class="mb-1.5 block text-xs font-semibold text-ask-ink">Rencana Hari / Catatan (Opsional)</label>
                                        <textarea id="survei-catatan" name="catatan" rows="2" maxlength="2000" placeholder="Contoh: Ingin survei Sabtu pagi" class="w-full rounded-[18px] border border-[#E6DDD9] bg-canvas px-4 py-3 text-sm text-ask-ink focus:border-petrol"></textarea>
                                    </div>
                                    <label class="flex items-start gap-2.5 text-xs leading-relaxed text-ask-muted">
                                        <input type="checkbox" name="persetujuan" value="1" required class="mt-0.5 h-4 w-4 shrink-0 accent-petrol">
                                        <span><?php echo esc_html($privacy); ?></span>
                                    </label>
                                    <?php if ($notice && $notice['type'] === 'error') : ?>
                                        <div role="alert" class="space-y-2 rounded-xl border border-crimson/30 bg-[#FFF0EF] px-3.5 py-2.5 text-xs text-crimson">
                                            <p><?php echo esc_html($notice['message']); ?></p>
                                            <?php if ($wa_url !== '') : ?>
                                                <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-block font-semibold text-petrol-dark underline">Atau kirim langsung melalui WhatsApp</a>
                                            <?php endif; ?>
                                        </div>
                                    <?php endif; ?>
                                    <button type="submit" class="inline-flex h-12 w-full items-center justify-center rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press">Kirim Permintaan Survei</button>
                                </form>
                            <?php endif; ?>
                        </div>
                    </div>
                </aside>
            </div>
        </section>

        <?php if (!empty($related)) : ?>
            <section class="mx-auto max-w-7xl border-t border-[#E6DDD9] px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-20">
                <div class="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p class="mb-0.5 font-editorial text-3xl text-petrol">Pilihan Serupa</p>
                        <h2 class="font-display text-2xl font-bold text-ask-ink sm:text-3xl">Properti Lain untuk Anda</h2>
                    </div>
                    <a href="<?php echo esc_url(home_url('/katalog/')); ?>" class="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-bold uppercase tracking-wider text-petrol hover:text-crimson sm:self-auto">
                        <span>Semua Katalog</span>
                        <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                    </a>
                </div>
                <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <?php foreach ($related as $idx => $item) : ?>
                        <?php ask_theme_render_property_card($item, ['staggerIndex' => $idx, 'whatsappNumber' => $wa_setting]); ?>
                    <?php endforeach; ?>
                </div>
            </section>
        <?php endif; ?>

        <!-- Mobile Sticky Bottom Dock -->
        <div class="fixed inset-x-0 bottom-0 z-30 border-t border-ask-border bg-canvas/96 px-4 py-3 shadow-[0_-8px_28px_-16px_rgba(24,41,47,0.28)] lg:hidden">
            <div class="flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <p class="text-[10px] uppercase tracking-wider text-ask-muted"><?php echo esc_html($property['tujuan'] === 'sewa' ? 'Harga Sewa' : 'Harga Penawaran'); ?></p>
                    <p class="truncate font-display text-lg font-bold tabular-nums text-crimson"><?php echo esc_html($display_rupiah); ?></p>
                </div>
                <div class="flex shrink-0 items-center gap-2">
                    <a href="#form-survei" class="inline-flex h-11 items-center rounded-full bg-seafoam-soft px-4 text-xs font-semibold text-petrol-dark ask-press">Form Survei</a>
                    <?php if ($wa_url !== '') : ?>
                        <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-crimson-hover ask-press">
                            <?php echo ask_theme_icon('message-circle', 'h-3.5 w-3.5'); ?>
                            <span>Survei WA</span>
                        </a>
                    <?php endif; ?>
                </div>
            </div>
        </div>

        <!-- All Photos Sheet -->
        <div id="ask-gallery-sheet" role="dialog" aria-modal="true" aria-label="Semua foto properti" style="display:none;" class="fixed inset-0 z-50 overflow-y-auto bg-canvas">
            <div class="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E6DDD9] bg-canvas/95 px-4 sm:px-8">
                <button type="button" data-ask-close-gallery class="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-ask-ink hover:text-crimson ask-press">
                    <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                    <span>Kembali</span>
                </button>
                <p class="truncate text-xs font-bold tabular-nums text-ask-ink sm:text-sm">Galeri Foto (<?php echo esc_html((string) $image_count); ?>)</p>
                <button type="button" data-ask-close-gallery aria-label="Tutup galeri foto" class="flex h-10 w-10 items-center justify-center rounded-full bg-ask-ink text-white ask-arrow-btn">
                    <?php echo ask_theme_icon('x', 'h-4 w-4'); ?>
                </button>
            </div>
            <div class="mx-auto max-w-5xl px-4 py-6 sm:px-8">
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <?php foreach ($gallery as $i => $img) : ?>
                        <button type="button" data-ask-open-lightbox="<?php echo esc_attr((string) $i); ?>" class="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-seafoam-soft">
                            <img src="<?php echo esc_url((string) $img['url']); ?>" alt="<?php echo esc_attr((string) ($img['alt'] ?? $title)); ?>" width="<?php echo esc_attr((string) ($img['width'] ?? 1200)); ?>" height="<?php echo esc_attr((string) ($img['height'] ?? 900)); ?>" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]">
                        </button>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>

        <!-- Lightbox -->
        <div id="ask-lightbox" role="dialog" aria-modal="true" aria-label="Tampilan penuh foto" style="display:none;" class="fixed inset-0 z-[60] bg-ask-ink/95">
            <div class="flex h-full flex-col">
                <div class="flex items-center justify-between gap-4 px-4 py-3 text-white sm:px-6">
                    <p class="text-xs font-semibold tabular-nums" data-ask-lightbox-count></p>
                    <button type="button" data-ask-close-lightbox aria-label="Tutup tampilan penuh" class="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
                        <?php echo ask_theme_icon('x', 'h-5 w-5'); ?>
                    </button>
                </div>
                <div class="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-6">
                    <?php if ($image_count > 0) : ?>
                        <img data-ask-lightbox-img src="<?php echo esc_url((string) $gallery[0]['url']); ?>" alt="<?php echo esc_attr($title); ?>" class="max-h-full max-w-full rounded-xl object-contain">
                    <?php endif; ?>
                    <?php if ($image_count > 1) : ?>
                        <button type="button" data-ask-lightbox-prev aria-label="Foto sebelumnya" class="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:left-6">
                            <?php echo ask_theme_icon('arrow-left', 'h-5 w-5'); ?>
                        </button>
                        <button type="button" data-ask-lightbox-next aria-label="Foto berikutnya" class="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:right-6">
                            <?php echo ask_theme_icon('arrow-right', 'h-5 w-5'); ?>
                        </button>
                    <?php endif; ?>
                </div>
                <?php if ($image_count > 1) : ?>
                    <div class="no-scrollbar flex items-center justify-center gap-2 overflow-x-auto px-4 pb-4">
                        <?php foreach ($gallery as $i => $img) : ?>
                            <button type="button" data-ask-lightbox-thumb="<?php echo esc_attr((string) $i); ?>" aria-label="Tampilkan foto <?php echo esc_attr((string) ($i + 1)); ?>" class="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all <?php echo $i === 0 ? 'border-white opacity-100' : 'border-transparent opacity-60 hover:opacity-100'; ?>">
                                <img src="<?php echo esc_url((string) $img['url']); ?>" alt="" width="160" height="112" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover">
                            </button>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </div>
        </div>

        <script type="application/json" id="ask-property-gallery-data"><?php echo wp_json_encode(array_map(fn($g) => ['url' => $g['url'] ?? '', 'alt' => $g['alt'] ?? $title], $gallery), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); ?></script>
    </div>
    <?php
endwhile;

get_footer();
