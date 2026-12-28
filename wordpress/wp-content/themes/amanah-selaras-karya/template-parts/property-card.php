<?php
if (!defined('ABSPATH')) {
    exit;
}

if (!function_exists('ask_theme_render_property_card')) {
    function ask_theme_render_property_card(array $p, array $opts = []): void {
        $show_save = $opts['showSave'] ?? true;
        $saved = !empty($opts['saved']);
        $stagger = (int) ($opts['staggerIndex'] ?? 0);
        $fallback_wa = (string) ($opts['whatsappNumber'] ?? '');
        $gallery = is_array($p['gallery'] ?? null) ? $p['gallery'] : [];
        $image_count = count($gallery);
        $slug = (string) ($p['slug'] ?? '');
        $title = (string) ($p['title'] ?? '');
        $detail_url = !empty($p['url']) ? (string) $p['url'] : ask_theme_property_url($p);
        $tujuan = (string) ($p['tujuan'] ?? 'jual');
        $status_text = $tujuan === 'sewa' ? 'Disewa' : 'Dijual';
        $type_label = !empty($p['tipe']) ? ask_theme_type_label((string) $p['tipe']) : '';
        $harga = isset($p['harga']) ? (int) $p['harga'] : 0;
        $date_label = ask_theme_date((string) ($p['updatedAt'] ?? ''));
        $wa_number = trim((string) ($p['whatsappNumber'] ?? ''));
        if ($wa_number === '') {
            $wa_number = $fallback_wa;
        }
        $wa_url = '';
        if ($wa_number !== '') {
            $msg = sprintf(
                'Halo Amanah Selaras Karya, saya tertarik dengan properti %s (%s). Mohon informasi lebih lanjut.',
                $title,
                $slug
            );
            $wa_url = ask_theme_whatsapp($wa_number, $msg);
        }
        $specs = [];
        if (!empty($p['luasTanah'])) {
            $specs[] = 'LT ' . (int) $p['luasTanah'] . ' m²';
        }
        if (!empty($p['luasBangunan'])) {
            $specs[] = 'LB ' . (int) $p['luasBangunan'] . ' m²';
        }
        if (!empty($p['kamarTidur'])) {
            $specs[] = (int) $p['kamarTidur'] . ' KT';
        }
        if (!empty($p['kamarMandi'])) {
            $specs[] = (int) $p['kamarMandi'] . ' KM';
        }
        ?>
        <article
            class="group flex flex-col overflow-hidden rounded-[18px] border border-[#EAE2DE] bg-surface ask-card-enter transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06]"
            style="animation-delay: <?php echo esc_attr((string) (min($stagger, 8) * 45)); ?>ms;"
            data-ask-card
        >
            <div class="relative aspect-[16/10] w-full overflow-hidden bg-seafoam-soft" data-ask-gallery data-count="<?php echo esc_attr((string) $image_count); ?>">
                <?php if ($image_count > 0) : ?>
                    <div class="flex h-full w-full transition-transform duration-500 ease-out" data-ask-gallery-track style="transform: translateX(0);">
                        <?php foreach ($gallery as $idx => $image) : ?>
                            <a
                                href="<?php echo esc_url($detail_url); ?>"
                                class="block h-full w-full shrink-0 text-left transition-transform duration-150 active:scale-[0.99]"
                                aria-label="Lihat detail <?php echo esc_attr($title); ?>"
                                <?php echo $idx !== 0 ? 'aria-hidden="true" tabindex="-1"' : ''; ?>
                            >
                                <img
                                    src="<?php echo esc_url(ask_theme_image((string) ($image['url'] ?? ''))); ?>"
                                    alt="<?php echo esc_attr((string) (($image['alt'] ?? '') !== '' ? $image['alt'] : $title)); ?>"
                                    width="<?php echo esc_attr((string) ($image['width'] ?? 800)); ?>"
                                    height="<?php echo esc_attr((string) ($image['height'] ?? 600)); ?>"
                                    loading="<?php echo $idx === 0 ? 'eager' : 'lazy'; ?>"
                                    referrerpolicy="no-referrer"
                                    class="h-full w-full object-cover"
                                >
                            </a>
                        <?php endforeach; ?>
                    </div>
                <?php else : ?>
                    <div class="flex h-full w-full flex-col items-center justify-center gap-2 text-ask-muted">
                        <?php echo ask_theme_icon('building-2', 'h-8 w-8'); ?>
                        <span class="text-xs font-medium">Foto belum tersedia</span>
                    </div>
                <?php endif; ?>

                <?php if ($image_count > 1) : ?>
                    <button type="button" data-ask-gallery-prev aria-label="Gambar sebelumnya untuk <?php echo esc_attr($title); ?>" class="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ask-ink shadow-md hover:bg-white ask-press">
                        <?php echo ask_theme_icon('chevron-left', 'h-5 w-5', 2.5); ?>
                    </button>
                    <button type="button" data-ask-gallery-next aria-label="Gambar berikutnya untuk <?php echo esc_attr($title); ?>" class="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ask-ink shadow-md hover:bg-white ask-press">
                        <?php echo ask_theme_icon('chevron-right', 'h-5 w-5', 2.5); ?>
                    </button>
                    <div class="absolute inset-x-0 bottom-1 z-10 flex items-center justify-center gap-0.5">
                        <?php foreach ($gallery as $idx => $image) : ?>
                            <button type="button" data-ask-gallery-dot="<?php echo esc_attr((string) $idx); ?>" aria-label="Tampilkan gambar <?php echo esc_attr((string) ($idx + 1)); ?> dari <?php echo esc_attr((string) $image_count); ?>" <?php echo $idx === 0 ? 'aria-current="true"' : ''; ?> class="flex h-11 w-6 items-center justify-center ask-press">
                                <span data-ask-gallery-bar class="block h-1.5 rounded-full transition-all duration-200 <?php echo $idx === 0 ? 'w-4 bg-white' : 'w-1.5 bg-white/60'; ?>"></span>
                            </button>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>

                <span class="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center rounded-md bg-crimson px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    <?php echo esc_html($status_text . ($type_label !== '' ? ' · ' . $type_label : '')); ?>
                </span>

                <?php if ($show_save) : ?>
                    <button
                        type="button"
                        data-ask-save="<?php echo esc_attr($slug); ?>"
                        aria-label="<?php echo esc_attr($saved ? 'Hapus dari tersimpan' : 'Simpan properti'); ?>"
                        aria-pressed="<?php echo $saved ? 'true' : 'false'; ?>"
                        class="ask-card-save absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full shadow-xs ask-press <?php echo $saved ? 'bg-crimson text-white' : 'bg-surface/90 text-ask-ink hover:bg-surface'; ?>"
                    >
                        <span class="inline-flex" data-ask-save-icon>
                            <?php echo ask_theme_icon('bookmark', 'h-4 w-4'); ?>
                        </span>
                    </button>
                <?php endif; ?>
            </div>

            <div class="flex flex-1 flex-col px-4 pb-4 pt-3">
                <div class="flex items-start justify-between gap-2">
                    <p class="min-w-0 font-display text-[17px] font-bold leading-tight tabular-nums text-crimson">
                        <?php echo esc_html(ask_theme_rupiah($harga > 0 ? $harga : null)); ?>
                        <?php if ($tujuan === 'sewa' && $harga > 0) : ?>
                            <span class="ml-0.5 font-sans text-[10px] font-medium text-ask-muted">/thn</span>
                        <?php endif; ?>
                    </p>
                    <?php if ($date_label !== '') : ?>
                        <span class="shrink-0 pt-0.5 text-[10px] tabular-nums text-ask-muted"><?php echo esc_html($date_label); ?></span>
                    <?php endif; ?>
                </div>

                <h3 class="mt-1.5 font-display text-sm font-semibold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
                    <a href="<?php echo esc_url($detail_url); ?>" class="line-clamp-2 hover:underline focus-visible:underline"><?php echo esc_html($title); ?></a>
                </h3>

                <p class="mt-1 flex items-center gap-1 text-xs text-ask-muted">
                    <?php echo ask_theme_icon('map-pin', 'h-3.5 w-3.5 shrink-0 text-petrol'); ?>
                    <span class="truncate"><?php echo esc_html(!empty($p['lokasi']) ? (string) $p['lokasi'] : 'Lokasi terverifikasi'); ?></span>
                </p>

                <div class="mb-3 mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium tabular-nums text-ask-muted">
                    <?php if (!empty($specs)) : ?>
                        <?php foreach ($specs as $idx => $spec) : ?>
                            <span class="inline-flex items-center gap-2">
                                <?php if ($idx > 0) : ?>
                                    <span aria-hidden="true" class="text-ask-border">·</span>
                                <?php endif; ?>
                                <?php echo esc_html($spec); ?>
                            </span>
                        <?php endforeach; ?>
                    <?php else : ?>
                        <span><?php echo esc_html(!empty($p['kondisi']) ? (string) $p['kondisi'] : 'Siap survei'); ?></span>
                    <?php endif; ?>
                </div>

                <div class="mt-auto flex items-center justify-end border-t border-[#F0EAE7] pt-3">
                    <div class="flex shrink-0 items-center gap-1.5">
                        <?php if ($wa_url !== '') : ?>
                            <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex h-11 items-center gap-1.5 rounded-full bg-petrol px-3.5 text-[11px] font-semibold text-white hover:bg-petrol-dark ask-press" aria-label="Tanya via WhatsApp tentang <?php echo esc_attr($title); ?>">
                                <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                                <span>WhatsApp</span>
                            </a>
                        <?php endif; ?>
                        <a href="<?php echo esc_url($detail_url); ?>" aria-label="Buka detail <?php echo esc_attr($title); ?>" class="flex h-11 w-11 items-center justify-center rounded-full border border-ask-border text-ask-ink group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn">
                            <?php echo ask_theme_icon('arrow-up-right', 'h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5'); ?>
                        </a>
                    </div>
                </div>
            </div>
        </article>
        <?php
    }
}
