<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

$params = [];
foreach (['lokasi', 'tipe', 'tujuan', 'max_harga', 'min_harga', 'min_lt', 'min_lb', 'min_kt', 'sort', 'page'] as $key) {
    if (isset($_GET[$key]) && $_GET[$key] !== '') {
        $params[$key] = sanitize_text_field(wp_unslash((string) $_GET[$key]));
    }
}
$params['per_page'] = 12;
$result = function_exists('ask_public_query_properties')
    ? ask_public_query_properties($params)
    : ['items' => [], 'total' => 0, 'totalPages' => 1, 'page' => 1, 'facets' => []];
$items = $result['items'];
$facets = $result['facets'] ?? (function_exists('ask_public_get_facets') ? ask_public_get_facets() : []);
$locations = $facets['locations'] ?? [];
$types = !empty($facets['types']) ? $facets['types'] : ['rumah_primary', 'rumah_secondary', 'tanah_kavling', 'ruko', 'apartemen', 'komersial'];
$wa = ask_theme_setting('whatsapp_number');
$wa_url = $wa !== '' ? ask_theme_whatsapp($wa, 'Halo Amanah Selaras Karya, saya sedang mencari properti dengan kriteria khusus dan ingin berkonsultasi.') : '';
$current_tujuan = $params['tujuan'] ?? 'semua';
$advanced_open = !empty($params['min_lt']) || !empty($params['min_lb']) || !empty($params['min_kt']);
$active_count = count(array_filter([
    !empty($params['lokasi']), !empty($params['tipe']), !empty($params['tujuan']),
    !empty($params['max_harga']), !empty($params['min_lt']), !empty($params['min_lb']), !empty($params['min_kt']),
]));
$page_num = max(1, (int) ($result['page'] ?? 1));
$total_pages = max(1, (int) ($result['totalPages'] ?? 1));
$base_args = $params;
unset($base_args['per_page'], $base_args['page']);
$page_url = fn(int $p) => add_query_arg(array_merge($base_args, $p > 1 ? ['page' => $p] : []), home_url('/katalog/'));
$reset_url = home_url('/katalog/');
$tab_url = function (string $tx) use ($base_args) {
    $args = $base_args;
    if ($tx === 'semua') {
        unset($args['tujuan']);
    } else {
        $args['tujuan'] = $tx;
    }
    unset($args['page']);
    return add_query_arg($args, home_url('/katalog/'));
};
?>
<div class="overflow-x-clip bg-canvas">
    <section class="border-b border-ask-border bg-surface">
        <div class="mx-auto max-w-7xl px-4 pb-4 pt-5 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" class="mb-2 flex items-center gap-1.5 text-[11px] text-ask-muted">
                <a href="<?php echo esc_url(home_url('/')); ?>" class="hover:text-petrol">Beranda</a>
                <span aria-hidden="true">/</span>
                <span class="text-ask-ink">Katalog Properti</span>
            </nav>
            <h1 class="font-display text-xl font-bold text-ask-ink sm:text-2xl">Katalog Properti Dijual &amp; Disewa</h1>
            <p class="mt-1 max-w-2xl text-xs leading-relaxed text-ask-muted sm:text-sm">Telusuri rumah, apartemen, ruko, dan tanah kavling terkurasi dengan legalitas jelas dan harga transparan.</p>
        </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div class="space-y-3 rounded-2xl border border-[#EAE2DE] bg-surface p-3 shadow-lg shadow-ask-ink/5 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="no-scrollbar max-w-full overflow-x-auto">
                    <?php
                    ask_theme_sliding_tabs(
                        [
                            ['id' => 'semua', 'label' => 'Semua', 'href' => $tab_url('semua')],
                            ['id' => 'jual', 'label' => 'Dijual', 'href' => $tab_url('jual')],
                            ['id' => 'sewa', 'label' => 'Disewa', 'href' => $tab_url('sewa')],
                        ],
                        $current_tujuan,
                        ['ariaLabel' => 'Status transaksi', 'size' => 'sm']
                    );
                    ?>
                </div>

                <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" data-ask-saved-toggle aria-pressed="false" class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ask-border bg-canvas px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">
                        <?php echo ask_theme_icon('bookmark', 'h-3.5 w-3.5'); ?>
                        <span class="tabular-nums">Tersimpan (<span data-ask-saved-count>0</span>)</span>
                    </button>
                    <?php if ($active_count > 0) : ?>
                        <a href="<?php echo esc_url($reset_url); ?>" class="inline-flex min-h-11 items-center gap-1 rounded-full px-3.5 text-xs font-semibold text-crimson hover:bg-[#FFF0EF] ask-press">
                            <?php echo ask_theme_icon('rotate-ccw', 'h-3.5 w-3.5'); ?>
                            <span>Reset (<?php echo esc_html((string) $active_count); ?>)</span>
                        </a>
                    <?php endif; ?>
                </div>
            </div>

            <form method="get" action="<?php echo esc_url(home_url('/katalog/')); ?>" aria-label="Filter pencarian katalog" class="space-y-3" data-ask-katalog-form>
                <?php if (!empty($params['tujuan'])) : ?>
                    <input type="hidden" name="tujuan" value="<?php echo esc_attr($params['tujuan']); ?>">
                <?php endif; ?>
                <?php if (!empty($params['sort'])) : ?>
                    <input type="hidden" name="sort" value="<?php echo esc_attr($params['sort']); ?>">
                <?php endif; ?>

                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
                    <div class="relative sm:col-span-2 lg:col-span-5">
                        <label for="cat-lokasi" class="sr-only">Lokasi / Kawasan</label>
                        <?php echo ask_theme_icon('map-pin', 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol'); ?>
                        <input id="cat-lokasi" name="lokasi" type="text" <?php echo !empty($locations) ? 'list="katalog-lokasi-options"' : ''; ?> value="<?php echo esc_attr($params['lokasi'] ?? ''); ?>" placeholder="Masukkan lokasi atau kawasan" class="h-11 w-full rounded-lg border border-[#E6DDD9] bg-canvas pl-9 pr-3 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                        <?php if (!empty($locations)) : ?>
                            <datalist id="katalog-lokasi-options">
                                <?php foreach ($locations as $loc) : ?>
                                    <option value="<?php echo esc_attr($loc); ?>"></option>
                                <?php endforeach; ?>
                            </datalist>
                        <?php endif; ?>
                    </div>

                    <div class="lg:col-span-3">
                        <label for="cat-tipe" class="sr-only">Tipe Properti</label>
                        <select id="cat-tipe" name="tipe" class="h-11 w-full rounded-lg border border-[#E6DDD9] bg-canvas px-3 text-sm text-ask-ink focus:border-petrol">
                            <option value="">Pilih Tipe</option>
                            <?php foreach ($types as $code) : ?>
                                <option value="<?php echo esc_attr($code); ?>" <?php selected($params['tipe'] ?? '', (string) $code); ?>><?php echo esc_html(ask_theme_type_label((string) $code)); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div class="lg:col-span-2">
                        <label for="cat-harga" class="sr-only">Harga Maksimal</label>
                        <select id="cat-harga" name="max_harga" class="h-11 w-full rounded-lg border border-[#E6DDD9] bg-canvas px-3 text-sm text-ask-ink focus:border-petrol">
                            <option value="">Harga</option>
                            <?php foreach (['1000000000' => 'Sampai Rp 1 M', '2500000000' => 'Sampai Rp 2,5 M', '5000000000' => 'Sampai Rp 5 M', '10000000000' => 'Sampai Rp 10 M'] as $val => $label) : ?>
                                <option value="<?php echo esc_attr((string) $val); ?>" <?php selected($params['max_harga'] ?? '', (string) $val); ?>><?php echo esc_html($label); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div class="flex gap-2 sm:col-span-2 lg:col-span-2">
                        <button type="button" data-ask-advanced-toggle aria-expanded="<?php echo $advanced_open ? 'true' : 'false'; ?>" aria-controls="katalog-advanced-filter" data-open-class="border-petrol bg-petrol text-white" class="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ask-press <?php echo $advanced_open ? 'border-petrol bg-petrol text-white' : 'border-[#DDD4CF] bg-surface text-ask-ink hover:border-petrol'; ?>">
                            <?php echo ask_theme_icon('sliders', 'h-3.5 w-3.5'); ?>
                            <span>Filter</span>
                        </button>
                        <button type="submit" class="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-crimson px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                            <?php echo ask_theme_icon('search', 'h-4 w-4'); ?>
                            <span>Cari</span>
                        </button>
                    </div>
                </div>

                <div id="katalog-advanced-filter" class="ask-accordion-panel" data-open="<?php echo $advanced_open ? 'true' : 'false'; ?>">
                    <div class="ask-accordion-inner">
                        <div class="grid grid-cols-1 gap-3 border-t border-[#F0EAE7] pt-3 sm:grid-cols-3">
                            <div>
                                <label for="cat-min-lt" class="mb-1.5 block text-xs font-semibold text-ask-muted">Min. Luas Tanah (m²)</label>
                                <input id="cat-min-lt" name="min_lt" type="number" min="0" value="<?php echo esc_attr($params['min_lt'] ?? ''); ?>" placeholder="Contoh: 90" class="h-11 w-full rounded-lg border border-[#E6DDD9] bg-canvas px-3 text-xs tabular-nums text-ask-ink">
                            </div>
                            <div>
                                <label for="cat-min-lb" class="mb-1.5 block text-xs font-semibold text-ask-muted">Min. Luas Bangunan (m²)</label>
                                <input id="cat-min-lb" name="min_lb" type="number" min="0" value="<?php echo esc_attr($params['min_lb'] ?? ''); ?>" placeholder="Contoh: 70" class="h-11 w-full rounded-lg border border-[#E6DDD9] bg-canvas px-3 text-xs tabular-nums text-ask-ink">
                            </div>
                            <div>
                                <label for="cat-min-kt" class="mb-1.5 block text-xs font-semibold text-ask-muted">Min. Kamar Tidur</label>
                                <select id="cat-min-kt" name="min_kt" class="h-11 w-full rounded-lg border border-[#E6DDD9] bg-canvas px-3 text-xs text-ask-ink">
                                    <option value="">Semua</option>
                                    <option value="2" <?php selected($params['min_kt'] ?? '', '2'); ?>>Minimal 2 KT</option>
                                    <option value="3" <?php selected($params['min_kt'] ?? '', '3'); ?>>Minimal 3 KT</option>
                                    <option value="4" <?php selected($params['min_kt'] ?? '', '4'); ?>>Minimal 4 KT</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-20">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-ask-border pb-6">
            <p class="text-sm tabular-nums text-ask-muted">
                Menampilkan <strong class="text-ask-ink" data-ask-visible-count><?php echo esc_html((string) count($items)); ?></strong>
                dari <strong class="text-ask-ink"><?php echo esc_html((string) (int) $result['total']); ?></strong> properti
                <?php if (!empty($params['lokasi'])) : ?>
                    <span> di <strong class="text-petrol"><?php echo esc_html($params['lokasi']); ?></strong></span>
                <?php endif; ?>
            </p>

            <form method="get" action="<?php echo esc_url(home_url('/katalog/')); ?>" class="inline-flex items-center gap-2 text-xs text-ask-muted">
                <?php foreach ($base_args as $k => $v) : if ($k === 'sort') { continue; } ?>
                    <input type="hidden" name="<?php echo esc_attr($k); ?>" value="<?php echo esc_attr($v); ?>">
                <?php endforeach; ?>
                <span>Urutkan:</span>
                <select name="sort" onchange="this.form.submit()" aria-label="Urutkan daftar properti" class="h-11 rounded-full border border-ask-border bg-surface px-4 text-xs font-medium text-ask-ink">
                    <option value="terbaru" <?php selected($params['sort'] ?? 'terbaru', 'terbaru'); ?>>Terbaru</option>
                    <option value="harga_asc" <?php selected($params['sort'] ?? '', 'harga_asc'); ?>>Harga Terendah</option>
                    <option value="harga_desc" <?php selected($params['sort'] ?? '', 'harga_desc'); ?>>Harga Tertinggi</option>
                </select>
            </form>
        </div>

        <?php if (empty($items)) : ?>
            <div class="mx-auto max-w-md rounded-[22px] border border-dashed border-ask-border bg-surface px-6 py-12 text-center" data-ask-katalog-empty>
                <p class="font-display text-base font-bold text-ask-ink">Belum ada properti yang cocok dengan filter ini</p>
                <p class="mt-1.5 text-xs leading-relaxed text-ask-muted">Coba longgarkan rentang harga, lokasi, atau reset filter untuk melihat seluruh pilihan listing kami.</p>
                <a href="<?php echo esc_url($reset_url); ?>" class="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-petrol px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press">Tampilkan Semua Properti</a>
            </div>
        <?php else : ?>
            <div class="space-y-6">
                <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" data-ask-katalog-grid>
                    <?php foreach ($items as $idx => $property) : ?>
                        <div data-ask-katalog-item data-slug="<?php echo esc_attr((string) ($property['slug'] ?? '')); ?>">
                            <?php ask_theme_render_property_card($property, ['staggerIndex' => $idx, 'whatsappNumber' => $wa]); ?>
                        </div>
                    <?php endforeach; ?>
                </div>
                <div class="mx-auto hidden max-w-md rounded-[22px] border border-dashed border-ask-border bg-surface px-6 py-12 text-center" data-ask-saved-empty>
                    <p class="font-display text-base font-bold text-ask-ink">Belum ada properti tersimpan</p>
                    <p class="mt-1.5 text-xs leading-relaxed text-ask-muted">Tekan ikon bookmark pada kartu properti untuk menyimpannya di perangkat ini.</p>
                </div>

                <?php if ($total_pages > 1) : ?>
                    <nav aria-label="Navigasi halaman katalog" class="flex flex-wrap items-center justify-between gap-3 border-t border-ask-border pt-8">
                        <p class="text-xs font-medium tabular-nums text-ask-muted">Halaman <?php echo esc_html((string) $page_num); ?> dari <?php echo esc_html((string) $total_pages); ?></p>
                        <div class="flex flex-wrap items-center gap-2">
                            <?php if ($page_num > 1) : ?>
                                <a href="<?php echo esc_url($page_url($page_num - 1)); ?>" class="inline-flex h-11 items-center rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">Sebelumnya</a>
                            <?php else : ?>
                                <span class="inline-flex h-11 items-center rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink opacity-45">Sebelumnya</span>
                            <?php endif; ?>
                            <?php for ($p = 1; $p <= $total_pages; $p++) : ?>
                                <a href="<?php echo esc_url($page_url($p)); ?>" <?php echo $p === $page_num ? 'aria-current="page"' : ''; ?> class="inline-flex h-11 w-11 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ask-press <?php echo $p === $page_num ? 'bg-petrol-dark text-white' : 'border border-ask-border bg-surface text-ask-ink hover:border-petrol'; ?>"><?php echo esc_html((string) $p); ?></a>
                            <?php endfor; ?>
                            <?php if ($page_num < $total_pages) : ?>
                                <a href="<?php echo esc_url($page_url($page_num + 1)); ?>" class="inline-flex h-11 items-center rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">Berikutnya</a>
                            <?php else : ?>
                                <span class="inline-flex h-11 items-center rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink opacity-45">Berikutnya</span>
                            <?php endif; ?>
                        </div>
                    </nav>
                <?php endif; ?>
            </div>
        <?php endif; ?>

        <div class="relative mt-16 flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-petrol-dark p-8 text-white sm:p-10 lg:flex-row lg:items-center">
            <div class="max-w-xl">
                <p class="mb-1 font-editorial text-2xl text-seafoam sm:text-3xl">Belum Menemukan Unit yang Pas?</p>
                <h2 class="font-display text-xl font-bold leading-snug sm:text-2xl">Sampaikan kriteria Anda atau titipkan aset untuk kami pasarkan.</h2>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-3">
                <?php if ($wa_url !== '') : ?>
                    <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                        <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                        <span>Konsultasi WA</span>
                    </a>
                <?php else : ?>
                    <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"><span>Hubungi Tim Kami</span></a>
                <?php endif; ?>
                <a href="<?php echo esc_url(home_url('/titip-jual/')); ?>" class="inline-flex min-h-12 items-center whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-5 text-xs font-semibold text-white hover:bg-white/25 ask-press">Titip Jual Properti</a>
            </div>
        </div>
    </section>
</div>
<?php
get_footer();
