<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

$settings = [
    'wa' => ask_theme_setting('whatsapp_number'),
    'wa_msg' => ask_theme_setting('whatsapp_default_message'),
    'privacy' => ask_theme_setting('privacy_notice'),
];
$content = function_exists('ask_get_site_content') ? ask_get_site_content() : [];
$custom_headline = trim((string) ($content['heroHeadline'] ?? ''));
$hero_subtitle = trim((string) ($content['heroSubtitle'] ?? ''));
if ($hero_subtitle === '') {
    $hero_subtitle = 'Jual, beli, sewa, dan perantara properti terkurasi dengan pendampingan SHM, AJB, balik nama, hingga KPR secara amanah dan transparan.';
}
$hero_image = ask_theme_image(trim((string) ($content['heroImageUrl'] ?? '')) ?: '/images/ask-hero.jpg');
$testimonials = ask_theme_testimonials();
$cta_primary = trim((string) ($content['heroCtaPrimary'] ?? '')) ?: 'Cari Properti';
$cta_secondary = trim((string) ($content['heroCtaSecondary'] ?? '')) ?: 'Titip Jual / Sewa Properti';
$featured_id = trim((string) ($content['featuredPropertyId'] ?? ''));
$wa_url = $settings['wa'] !== '' ? ask_theme_whatsapp($settings['wa'], $settings['wa_msg']) : '';

$listing = function_exists('ask_public_query_properties')
    ? ask_public_query_properties(['per_page' => 12, 'page' => 1, 'sort' => 'terbaru'])
    : ['items' => [], 'total' => 0, 'totalPages' => 1, 'page' => 1, 'facets' => []];
$items = $listing['items'];
usort($items, function ($a, $b) use ($featured_id) {
    if ($featured_id !== '') {
        if ((string) ($a['id'] ?? '') === $featured_id) {
            return -1;
        }
        if ((string) ($b['id'] ?? '') === $featured_id) {
            return 1;
        }
    }
    return ((int) !empty($b['unggulan'])) - ((int) !empty($a['unggulan']));
});
$locations = $listing['facets']['locations'] ?? [];
$types = !empty($listing['facets']['types']) ? $listing['facets']['types'] : ['rumah_primary', 'rumah_secondary', 'tanah_kavling', 'ruko', 'apartemen', 'komersial'];
$active_count = (int) $listing['total'];
$articles = array_slice(ask_theme_articles(3), 0, 3);
$notice = function_exists('ask_public_form_notice') ? ask_public_form_notice() : null;
if ($notice && function_exists('ask_theme_setting') && isset($_GET['ask_code']) && sanitize_key((string) $_GET['ask_code']) === 'newsletter_ok') {
    $notice = null;
}

$approach_cards = [
    ['tag' => '01 · Kurasi Unit', 'title' => 'Opsi Fleksibel & Terkurasi', 'description' => 'Pilihan hunian primary, secondary, ruko, dan kavling yang disaring sesuai kebutuhan serta anggaran Anda.', 'image' => '/images/ask-house-cluster.jpg', 'to' => '/katalog/'],
    ['tag' => '02 · Transparansi', 'title' => 'Transaksi Amanah & Transparan', 'description' => 'Rincian kondisi fisik bangunan, ketentuan biaya, dan status sertifikat SHM/HGB disampaikan jujur sejak survei pertama.', 'image' => '/images/ask-townhouse.jpg', 'to' => '/tentang-kami/'],
    ['tag' => '03 · Legalitas & KPR', 'title' => 'Pendampingan Penuh hingga Akad', 'description' => 'Koordinasi pengecekan dokumen bersama notaris PPAT rekanan untuk SHM, AJB, balik nama, hingga proses KPR.', 'image' => '/images/ask-apartment.jpg', 'to' => '/kontak/'],
    ['tag' => '04 · Survei Privat', 'title' => 'Jadwal Survei Fleksibel & Gratis', 'description' => 'Kunjungan langsung ke lokasi properti bersama penasihat kami untuk menilai kondisi bangunan, akses, dan lingkungan tanpa biaya.', 'image' => '/images/ask-hero.jpg', 'to' => '/kontak/'],
    ['tag' => '05 · Titip Jual & Komersial', 'title' => 'Pemasaran Aset & Properti Usaha', 'description' => 'Bantu pemilik memasarkan hunian, ruko, atau kavling lebih terarah dengan verifikasi unit dan seleksi calon pembeli serius.', 'image' => '/images/ask-ruko.jpg', 'to' => '/titip-jual/'],
];
$service_rows = [
    ['number' => '01', 'title' => 'Hunian Primary & Secondary', 'description' => 'Pilihan rumah tinggal keluarga, cluster baru, dan hunian siap huni di kawasan berkembang dengan legalitas yang jelas.', 'cta' => 'Jelajahi Hunian', 'to' => '/katalog/?tipe=rumah_primary', 'image' => '/images/ask-house-cluster.jpg'],
    ['number' => '02', 'title' => 'Properti Komersial & Sewa', 'description' => 'Ruko boulevard, apartemen pusat kota, dan tanah kavling strategis untuk kebutuhan bisnis (B2B) maupun investasi sewa.', 'cta' => 'Lihat Komersial', 'to' => '/katalog/?tipe=ruko', 'image' => '/images/ask-ruko.jpg'],
    ['number' => '03', 'title' => 'Pendampingan Legalitas & KPR', 'description' => 'Bantuan koordinasi pengecekan SHM/HGB, penyusunan AJB, balik nama sertifikat, serta panduan pemberkasan KPR bank rekanan.', 'cta' => 'Konsultasi Sekarang', 'to' => '/kontak/', 'image' => '/images/ask-kavling.jpg'],
    ['number' => '04', 'title' => 'Titip Jual & Pemasaran Aset', 'description' => 'Bantu pemilik properti menjual atau menyewakan aset lebih terarah dengan penyajian rapi dan seleksi calon pembeli serius.', 'cta' => 'Titip Jual Properti', 'to' => '/titip-jual/', 'image' => '/images/ask-townhouse.jpg'],
];
?>
<div class="overflow-x-clip bg-canvas">

    <!-- 1. Hero -->
    <section class="pb-10 pt-12 sm:pt-16">
        <div class="mx-auto mb-5 max-w-4xl px-4 text-center sm:mb-6 sm:px-6">
            <h1 class="mx-auto max-w-3xl text-balance font-display text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-ask-ink sm:text-5xl lg:text-[56px]">
                <?php if ($custom_headline !== '') : ?>
                    <?php echo esc_html($custom_headline); ?>
                <?php else : ?>
                    <span class="font-editorial font-medium text-petrol">Temukan Properti</span> yang Selaras dengan Masa Depan Anda
                <?php endif; ?>
            </h1>
            <p class="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ask-muted sm:text-[15px]"><?php echo esc_html($hero_subtitle); ?></p>
        </div>

        <div class="relative mt-2 w-full sm:mt-4">
            <div class="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 sm:h-36 lg:h-44" style="background: linear-gradient(to bottom, #FFF7F5 0%, rgba(255, 247, 245, 0.82) 22%, rgba(255, 247, 245, 0.28) 58%, rgba(255, 247, 245, 0) 100%);" aria-hidden="true"></div>
            <svg viewBox="0 0 1440 120" preserveAspectRatio="none" class="pointer-events-none absolute -top-px left-0 z-10 h-16 w-full sm:h-24 lg:h-28" aria-hidden="true">
                <path d="M0,0 L1440,0 L1440,34 C1180,118 880,104 720,86 C540,66 260,112 0,46 Z" fill="#FFF7F5" fill-opacity="0.45"></path>
                <path d="M0,0 L1440,0 L1440,22 C1160,96 890,72 720,58 C520,42 260,92 0,28 Z" fill="#FFF7F5"></path>
            </svg>

            <div class="pointer-events-none relative z-20 -mb-10 flex justify-center sm:-mb-12">
                <div class="flex h-20 w-20 items-center justify-center rounded-full border border-[#EAE1DD] bg-canvas p-3.5 shadow-lg shadow-ask-ink/10 sm:h-24 sm:w-24">
                    <img src="<?php echo esc_url(ask_theme_image('/images/logo-ask-icon.png')); ?>" alt="" aria-hidden="true" width="56" height="56" class="h-11 w-11 object-contain sm:h-12 sm:w-12">
                </div>
            </div>

            <div class="relative h-[430px] w-full overflow-hidden sm:h-[520px] lg:h-[580px]">
                <img src="<?php echo esc_url($hero_image); ?>" alt="Hunian modern tropis PT Amanah Selaras Karya" width="1600" height="900" fetchpriority="high" referrerpolicy="no-referrer" class="h-full w-full object-cover object-center">
                <div class="absolute inset-0 bg-gradient-to-b from-ask-ink/10 via-transparent to-ask-ink/40" aria-hidden="true"></div>
            </div>

            <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 sm:h-32" style="background: linear-gradient(to top, #FFF7F5 0%, rgba(255, 247, 245, 0.55) 36%, rgba(255, 247, 245, 0) 100%);" aria-hidden="true"></div>
            <svg viewBox="0 0 1440 110" preserveAspectRatio="none" class="pointer-events-none absolute -bottom-px left-0 z-10 h-14 w-full sm:h-20 lg:h-24" aria-hidden="true">
                <path d="M0,110 L1440,110 L1440,62 C1120,4 820,44 720,48 C560,54 280,10 0,68 Z" fill="#FFF7F5" fill-opacity="0.45"></path>
                <path d="M0,110 L1440,110 L1440,80 C1140,26 860,64 720,66 C560,68 280,30 0,82 Z" fill="#FFF7F5"></path>
            </svg>

            <div class="relative z-20 mx-auto -mt-32 max-w-2xl px-4 sm:-mt-40">
                <form action="<?php echo esc_url(home_url('/katalog/')); ?>" method="get" aria-label="Pencarian cepat properti" class="space-y-4 rounded-[24px] border border-[#EAE2DE] bg-surface p-4 shadow-2xl shadow-ask-ink/12 sm:p-6">
                    <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                            <label for="home-lokasi" class="mb-1.5 block text-xs font-semibold text-ask-ink">Lokasi</label>
                            <div class="relative">
                                <?php echo ask_theme_icon('map-pin', 'pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol'); ?>
                                <?php if (!empty($locations)) : ?>
                                    <select id="home-lokasi" name="lokasi" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-10 text-sm text-ask-ink focus:border-petrol">
                                        <option value="">Semua Area Layanan</option>
                                        <?php foreach ($locations as $loc) : ?>
                                            <option value="<?php echo esc_attr($loc); ?>"><?php echo esc_html($loc); ?></option>
                                        <?php endforeach; ?>
                                    </select>
                                <?php else : ?>
                                    <input id="home-lokasi" name="lokasi" type="text" placeholder="Kota atau kawasan" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                                <?php endif; ?>
                            </div>
                        </div>
                        <div>
                            <label for="home-tipe" class="mb-1.5 block text-xs font-semibold text-ask-ink">Tipe Properti</label>
                            <div class="relative">
                                <?php echo ask_theme_icon('building-2', 'pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol'); ?>
                                <select id="home-tipe" name="tipe" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-10 text-sm text-ask-ink focus:border-petrol">
                                    <option value="">Semua Tipe</option>
                                    <?php foreach ($types as $code) : ?>
                                        <option value="<?php echo esc_attr($code); ?>"><?php echo esc_html(ask_theme_type_label((string) $code)); ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label for="home-tujuan" class="mb-1.5 block text-xs font-semibold text-ask-ink">Transaksi</label>
                            <select id="home-tujuan" name="tujuan" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol">
                                <option value="">Beli &amp; Sewa</option>
                                <option value="jual">Dijual (Beli)</option>
                                <option value="sewa">Disewa</option>
                            </select>
                        </div>
                        <div>
                            <label for="home-harga" class="mb-1.5 block text-xs font-semibold text-ask-ink">Harga Maksimal</label>
                            <select id="home-harga" name="max_harga" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol">
                                <option value="">Semua Harga</option>
                                <option value="1000000000">Sampai Rp 1 M</option>
                                <option value="2500000000">Sampai Rp 2,5 M</option>
                                <option value="5000000000">Sampai Rp 5 M</option>
                                <option value="10000000000">Sampai Rp 10 M</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press">
                        <?php echo ask_theme_icon('search', 'h-4 w-4'); ?>
                        <span><?php echo esc_html($cta_primary); ?></span>
                    </button>
                </form>
            </div>
        </div>
    </section>

    <!-- 2. Pendekatan -->
    <section aria-labelledby="heading-pendekatan" class="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div class="mx-auto mb-12 max-w-2xl text-center">
            <h2 id="heading-pendekatan" class="mb-4 font-display text-3xl font-semibold text-ask-ink sm:text-4xl lg:text-5xl">
                Pendekatan <span class="font-editorial text-4xl text-crimson sm:text-5xl lg:text-6xl">Amanah</span> Selaras
            </h2>
            <p class="text-base font-medium leading-relaxed text-ask-ink sm:text-lg">
                Kami mengkurasi rumah tinggal, ruko, apartemen, dan lahan pilihan
                <span class="text-ask-muted">dengan rincian jujur, legalitas terverifikasi, dan layanan responsif.</span>
            </p>
        </div>

        <div id="ask-deck" tabindex="0" class="select-none space-y-8 outline-none" data-ask-deck data-count="<?php echo esc_attr((string) count($approach_cards)); ?>">
            <div data-ask-deck-stage class="relative mx-auto flex h-[390px] max-w-6xl touch-pan-y items-center justify-center sm:h-[455px]" aria-roledescription="carousel" aria-label="Tumpukan kartu pendekatan Amanah Selaras">
                <?php
                $initial_active = 2;
                $all_slots = ['front', 'right', 'far-right', 'left', 'far-left'];
                $slot_classes = [
                    'front' => 'z-30 opacity-100 shadow-2xl shadow-ask-ink/20 cursor-grab active:cursor-grabbing translate-x-0 translate-y-0 scale-100 rotate-0',
                    'right' => 'z-20 opacity-92 shadow-xl shadow-ask-ink/12 cursor-pointer hover:opacity-100 translate-x-[14%] sm:translate-x-[38%] md:translate-x-[44%] lg:translate-x-[46%] translate-y-3 sm:translate-y-4 scale-[0.87] sm:scale-[0.86] rotate-[5deg] hover:rotate-[3deg]',
                    'left' => 'z-20 opacity-92 shadow-xl shadow-ask-ink/12 cursor-pointer hover:opacity-100 -translate-x-[14%] sm:-translate-x-[38%] md:-translate-x-[44%] lg:-translate-x-[46%] translate-y-3 sm:translate-y-4 scale-[0.87] sm:scale-[0.86] -rotate-[5deg] hover:-rotate-[3deg]',
                    'far-right' => 'z-10 opacity-75 shadow-lg shadow-ask-ink/10 cursor-pointer hover:opacity-95 translate-x-[26%] sm:translate-x-[72%] md:translate-x-[82%] lg:translate-x-[88%] translate-y-6 sm:translate-y-9 scale-[0.74] rotate-[10deg] hover:rotate-[7.5deg]',
                    'far-left' => 'z-10 opacity-75 shadow-lg shadow-ask-ink/10 cursor-pointer hover:opacity-95 -translate-x-[26%] sm:-translate-x-[72%] md:-translate-x-[82%] lg:-translate-x-[88%] translate-y-6 sm:translate-y-9 scale-[0.74] -rotate-[10deg] hover:-rotate-[7.5deg]',
                    'back' => 'z-0 pointer-events-none opacity-0 translate-x-0 translate-y-8 scale-[0.68] rotate-0',
                ];
                foreach ($approach_cards as $idx => $card) :
                    $diff = ($idx - $initial_active + count($approach_cards)) % count($approach_cards);
                    $slot = $diff === 0 ? 'front' : ($diff === 1 ? 'right' : ($diff === count($approach_cards) - 1 ? 'left' : ($diff === 2 ? 'far-right' : ($diff === count($approach_cards) - 2 ? 'far-left' : 'back'))));
                    $is_front = $slot === 'front';
                    $is_far = $slot === 'far-left' || $slot === 'far-right';
                    $is_back = $slot === 'back';
                    ?>
                    <article
                        data-ask-deck-card="<?php echo esc_attr((string) $idx); ?>"
                        data-ask-deck-link="<?php echo esc_url(home_url($card['to'])); ?>"
                        data-ask-deck-title="<?php echo esc_attr($card['title']); ?>"
                        <?php echo $is_back ? 'aria-hidden="true"' : ''; ?>
                        class="absolute h-[350px] w-[72%] overflow-hidden rounded-[26px] border border-white/60 bg-ask-ink text-white transition-[transform,translate,scale,rotate,opacity,box-shadow] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[405px] sm:w-[320px] md:w-[340px] lg:w-[360px] <?php echo esc_attr($slot_classes[$slot]); ?>"
                    >
                        <img data-ask-deck-img src="<?php echo esc_url(ask_theme_image($card['image'])); ?>" alt="<?php echo esc_attr($card['title']); ?>" width="640" height="480" loading="lazy" class="pointer-events-none h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] <?php echo $is_front ? 'scale-100' : 'scale-[1.06]'; ?>">
                        <div data-ask-deck-grad class="absolute inset-0 bg-gradient-to-t transition-opacity duration-500 <?php echo $is_front ? 'from-ask-ink/95 via-ask-ink/35 to-ask-ink/15' : 'from-ask-ink/85 via-ask-ink/50 to-ask-ink/30'; ?>" aria-hidden="true"></div>
                        <div class="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                            <span class="rounded-full bg-ask-ink/55 px-3 py-1 text-[11px] font-semibold text-white"><?php echo esc_html($card['tag']); ?></span>
                            <a href="<?php echo esc_url(home_url($card['to'])); ?>" data-ask-deck-link-btn aria-label="Buka <?php echo esc_attr($card['title']); ?>" class="flex h-11 w-11 items-center justify-center rounded-full ask-arrow-btn <?php echo $is_front ? 'bg-white text-ask-ink hover:bg-petrol-dark hover:text-white' : 'bg-white/25 text-white hover:bg-white/40'; ?>">
                                <?php echo ask_theme_icon('arrow-up-right', 'h-4 w-4'); ?>
                            </a>
                        </div>
                        <div data-ask-deck-body class="absolute bottom-0 left-0 right-0 p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-7 <?php echo $is_front ? 'translate-y-0 opacity-100' : ($is_far ? 'translate-y-4 opacity-45' : 'translate-y-3 opacity-65'); ?>">
                            <h3 class="mb-2 font-display text-xl font-bold leading-snug sm:text-2xl"><?php echo esc_html($card['title']); ?></h3>
                            <p class="line-clamp-3 text-xs leading-relaxed text-white/90 sm:text-sm"><?php echo esc_html($card['description']); ?></p>
                        </div>
                    </article>
                <?php endforeach; ?>

                <button type="button" data-ask-deck-prev aria-label="Kartu sebelumnya" class="absolute left-1 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-lg hover:border-petrol-dark hover:bg-petrol-dark hover:text-white sm:left-4 ask-arrow-btn">
                    <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                </button>
                <button type="button" data-ask-deck-next aria-label="Kartu berikutnya" class="absolute right-1 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-lg hover:border-petrol-dark hover:bg-petrol-dark hover:text-white sm:right-4 ask-arrow-btn">
                    <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                </button>
            </div>

            <div class="flex flex-col items-center gap-3">
                <div class="flex items-center justify-center gap-4">
                    <span data-ask-deck-num class="text-xs font-bold tabular-nums text-ask-ink"><?php echo esc_html(str_pad((string) ($initial_active + 1), 2, '0', STR_PAD_LEFT)); ?></span>
                    <div class="h-[3px] w-28 overflow-hidden rounded-full bg-[#E3DAD6] sm:w-36">
                        <div data-ask-deck-bar class="h-full rounded-full bg-petrol transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" style="width: <?php echo esc_attr((string) (($initial_active + 1) / count($approach_cards) * 100)); ?>%;"></div>
                    </div>
                    <span class="text-xs font-medium tabular-nums text-ask-muted"><?php echo esc_html(str_pad((string) count($approach_cards), 2, '0', STR_PAD_LEFT)); ?></span>
                </div>
            </div>
        </div>
    </section>

    <!-- 3. Listing -->
    <section aria-labelledby="heading-listing" class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div class="mb-9 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
                <h2 id="heading-listing" class="leading-[1.08] text-ask-ink">
                    <span class="block font-editorial text-4xl text-petrol sm:text-5xl">Temukan Pilihan</span>
                    <span class="block font-display text-3xl font-bold sm:text-4xl">Properti yang Tepat untuk Anda</span>
                </h2>
            </div>
            <div class="no-scrollbar flex max-w-full items-center overflow-x-auto pb-1">
                <?php
                ask_theme_sliding_tabs(
                    [
                        ['id' => 'semua', 'label' => 'Semua'],
                        ['id' => 'jual', 'label' => 'Dijual'],
                        ['id' => 'sewa', 'label' => 'Disewa'],
                        ['id' => 'komersial', 'label' => 'Ruko & Tanah'],
                    ],
                    'semua',
                    ['ariaLabel' => 'Filter properti unggulan', 'size' => 'md', 'attr' => 'data-ask-home-tab']
                );
                ?>
            </div>
        </div>

        <?php if (empty($items)) : ?>
            <div class="mx-auto max-w-md rounded-[22px] border border-dashed border-ask-border bg-surface px-6 py-12 text-center">
                <p class="font-display text-base font-bold text-ask-ink">Belum Ada Properti</p>
                <p class="mt-1.5 text-xs leading-relaxed text-ask-muted">Listing properti akan tampil otomatis setelah dipublikasikan melalui CMS.</p>
            </div>
        <?php else : ?>
            <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" data-ask-home-grid>
                <?php foreach ($items as $idx => $item) :
                    $tag_list = ['semua'];
                    $tag_list[] = ($item['tujuan'] ?? 'jual') === 'sewa' ? 'sewa' : 'jual';
                    if (in_array((string) ($item['tipe'] ?? ''), ['ruko', 'tanah_kavling', 'komersial'], true)) {
                        $tag_list[] = 'komersial';
                    }
                    ?>
                    <div data-ask-home-card data-tags="<?php echo esc_attr(implode(' ', $tag_list)); ?>" <?php echo $idx >= 6 ? 'style="display:none"' : ''; ?>>
                        <?php ask_theme_render_property_card($item, ['staggerIndex' => $idx, 'whatsappNumber' => $settings['wa']]); ?>
                    </div>
                <?php endforeach; ?>
            </div>
            <div data-ask-home-empty class="mx-auto max-w-md rounded-[22px] border border-dashed border-ask-border bg-surface px-6 py-12 text-center" style="display:none;">
                <p class="font-display text-base font-bold text-ask-ink">Belum Ada Properti di Kategori Ini</p>
                <p class="mt-1.5 text-xs leading-relaxed text-ask-muted">Coba pilih tab kategori lain atau jelajahi seluruh katalog untuk melihat unit yang tersedia.</p>
            </div>
        <?php endif; ?>

        <div class="mt-10 flex justify-center">
            <a href="<?php echo esc_url(home_url('/katalog/')); ?>" class="inline-flex min-h-12 items-center gap-2 rounded-full bg-petrol px-7 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson ask-press">
                <span>Lihat Semua Katalog Properti</span>
                <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
            </a>
        </div>
    </section>

    <!-- 4. Keunggulan -->
    <section aria-labelledby="heading-keunggulan" class="mx-auto max-w-7xl px-3 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div class="relative overflow-hidden rounded-[28px] bg-petrol">
            <div class="absolute inset-0">
                <img src="<?php echo esc_url(ask_theme_image('/images/ask-house-cluster.jpg')); ?>" alt="" aria-hidden="true" width="1440" height="960" loading="lazy" class="h-full w-full object-cover object-bottom">
                <div class="absolute inset-0 bg-gradient-to-b from-petrol-dark via-petrol/94 to-petrol/30" aria-hidden="true"></div>
            </div>
            <div class="relative z-10 px-4 pb-20 pt-10 sm:px-10 sm:pb-56 sm:pt-16 lg:px-14 lg:pb-64">
                <div class="mx-auto mb-8 max-w-xl text-center text-white sm:mb-12">
                    <h2 id="heading-keunggulan" class="leading-[1.08]">
                        <span class="block font-editorial text-3xl text-seafoam sm:text-5xl">Dirancang untuk</span>
                        <span class="mt-0.5 block font-display text-2xl font-bold sm:text-4xl">Setiap Langkah Properti Anda</span>
                    </h2>
                    <p class="mx-auto mt-3 max-w-md text-xs leading-relaxed text-white/85 sm:text-sm">Dari memilih lokasi terbaik hingga tanda tangan akad, kami menjaga setiap tahapan tetap jelas dan terukur.</p>
                </div>
                <div class="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    <div class="order-1 flex min-h-[104px] flex-col items-center justify-center rounded-[20px] border border-white/25 bg-petrol-dark/70 p-4 text-center text-white sm:order-none sm:min-h-[168px] sm:p-6">
                        <p class="font-display text-2xl font-bold tabular-nums sm:text-4xl"><?php echo esc_html((string) $active_count); ?></p>
                        <p class="mt-1 text-xs leading-tight text-white/85">Listing Aktif di Katalog</p>
                    </div>
                    <div class="order-3 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EF] text-crimson sm:h-10 sm:w-10"><?php echo ask_theme_icon('shield-check', 'h-5 w-5'); ?></span>
                        <div class="mt-3">
                            <h3 class="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">Legalitas Bersih</h3>
                            <p class="mt-1 text-xs leading-relaxed text-ask-muted">Koordinasi cek SHM, HGB, dan AJB resmi bersama notaris PPAT rekanan.</p>
                        </div>
                    </div>
                    <div class="hidden lg:block" aria-hidden="true"></div>
                    <div class="order-4 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-seafoam-soft text-petrol sm:h-10 sm:w-10"><?php echo ask_theme_icon('landmark', 'h-5 w-5'); ?></span>
                        <div class="mt-3">
                            <h3 class="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">Bantuan Proses KPR</h3>
                            <p class="mt-1 text-xs leading-relaxed text-ask-muted">Pendampingan pemberkasan dan konsultasi opsi bank rekanan.</p>
                        </div>
                    </div>
                    <div class="order-5 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-seafoam-soft text-petrol sm:h-10 sm:w-10"><?php echo ask_theme_icon('key-round', 'h-5 w-5'); ?></span>
                        <div class="mt-3">
                            <h3 class="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">Harga Jujur &amp; Terbuka</h3>
                            <p class="mt-1 text-xs leading-relaxed text-ask-muted">Tanpa biaya tersembunyi; pajak dan ketentuan komisi dibuka di awal.</p>
                        </div>
                    </div>
                    <div class="hidden lg:block" aria-hidden="true"></div>
                    <div class="order-6 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EF] text-crimson sm:h-10 sm:w-10"><?php echo ask_theme_icon('clock', 'h-5 w-5'); ?></span>
                        <div class="mt-3">
                            <h3 class="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">Respon Cepat Survei</h3>
                            <p class="mt-1 text-xs leading-relaxed text-ask-muted">Penjadwalan survei lokasi fleksibel dan negosiasi langsung dengan pemilik.</p>
                        </div>
                    </div>
                    <div class="order-2 flex min-h-[104px] flex-col items-center justify-center rounded-[20px] border border-white/25 bg-petrol-dark/70 p-4 text-center text-white sm:order-none sm:min-h-[168px] sm:p-6">
                        <p class="font-display text-2xl font-bold sm:text-4xl">B2C &amp; B2B</p>
                        <p class="mt-1 text-xs leading-tight text-white/85">Hunian Keluarga hingga Aset Komersial</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- 5. Layanan -->
    <section aria-labelledby="heading-layanan" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div class="mb-10 max-w-xl">
            <h2 id="heading-layanan" class="leading-[1.08] text-ask-ink">
                <span class="block font-editorial text-4xl text-crimson sm:text-5xl">Semua Layanan</span>
                <span class="block font-display text-3xl font-bold sm:text-4xl">untuk Transaksi yang Tenang</span>
            </h2>
        </div>
        <div class="divide-y divide-[#E3DAD6] border-y border-[#E3DAD6]" data-ask-services>
            <?php foreach ($service_rows as $idx => $row) : $is_open = $idx === 0; ?>
                <div class="grid grid-cols-1 items-center gap-5 py-6 sm:py-7 lg:grid-cols-12">
                    <div class="lg:col-span-7">
                        <button type="button" data-ask-service-btn="<?php echo esc_attr((string) $idx); ?>" aria-expanded="<?php echo $is_open ? 'true' : 'false'; ?>" class="group flex w-full items-baseline gap-5 text-left">
                            <span class="w-10 shrink-0 font-display text-lg font-semibold tabular-nums transition-colors <?php echo $is_open ? 'text-crimson' : 'text-ask-muted'; ?>"><?php echo esc_html($row['number']); ?></span>
                            <span class="font-display text-xl font-semibold transition-colors sm:text-2xl <?php echo $is_open ? 'text-ask-ink' : 'text-ask-muted group-hover:text-ask-ink'; ?>"><?php echo esc_html($row['title']); ?></span>
                        </button>
                        <div class="ask-accordion-panel lg:pl-[60px]" data-open="<?php echo $is_open ? 'true' : 'false'; ?>">
                            <div class="ask-accordion-inner space-y-4">
                                <p class="max-w-md pt-2.5 text-sm leading-relaxed text-ask-muted"><?php echo esc_html($row['description']); ?></p>
                                <a href="<?php echo esc_url(home_url($row['to'])); ?>" class="inline-flex min-h-11 items-center gap-2 rounded-full bg-ask-ink px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson ask-press">
                                    <span><?php echo esc_html($row['cta']); ?></span>
                                    <?php echo ask_theme_icon('arrow-right', 'h-3.5 w-3.5'); ?>
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="lg:col-span-5">
                        <button type="button" data-ask-service-btn="<?php echo esc_attr((string) $idx); ?>" aria-label="Tampilkan layanan <?php echo esc_attr($row['title']); ?>" class="relative block w-full overflow-hidden rounded-2xl bg-seafoam-soft transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] <?php echo $is_open ? 'h-56 sm:h-64' : 'h-20 sm:h-24'; ?>">
                            <img src="<?php echo esc_url(ask_theme_image($row['image'])); ?>" alt="<?php echo esc_attr($row['title']); ?>" width="720" height="480" loading="lazy" class="h-full w-full object-cover">
                        </button>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </section>

    <!-- 6. Testimoni -->
    <section aria-labelledby="heading-testimoni" class="bg-ask-surface-warm py-14 lg:py-20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="mx-auto mb-10 max-w-xl text-center">
                <h2 id="heading-testimoni" class="leading-[1.08] text-ask-ink">
                    <span class="block font-editorial text-4xl text-petrol sm:text-5xl">Setiap Transaksi</span>
                    <span class="block font-display text-3xl font-bold sm:text-4xl">Punya Cerita Berharga</span>
                </h2>
                <p class="mt-3 text-sm text-ask-muted">Pengalaman klien yang telah selesai bertransaksi bersama Amanah Selaras Karya.</p>
            </div>

            <?php if (!empty($testimonials)) :
                $story_backdrops = [
                    ask_theme_image('/images/ask-apartment.jpg'),
                    ask_theme_image('/images/ask-ruko.jpg'),
                    ask_theme_image('/images/ask-townhouse.jpg'),
                ];
                $stories_payload = [];
                foreach ($testimonials as $i => $t) {
                    $t_name = (string) ($t['name'] ?? '');
                    $t_words = array_values(array_filter(preg_split('/\s+/', trim($t_name))));
                    $t_initials = strtoupper(implode('', array_map(fn($w) => mb_substr($w, 0, 1), array_slice($t_words, 0, 2))));
                    $stories_payload[] = [
                        'name' => $t_name,
                        'role' => (string) ($t['role'] ?? ''),
                        'quote' => (string) ($t['quote'] ?? ''),
                        'avatarUrl' => !empty($t['avatarUrl']) ? ask_theme_image((string) $t['avatarUrl']) : '',
                        'initials' => $t_initials ?: 'AS',
                        'rating' => max(1, min(5, (int) ($t['rating'] ?? 5))),
                        'backdrop' => $story_backdrops[$i % count($story_backdrops)],
                    ];
                }
                $story = $stories_payload[0];
                $rating = (int) $story['rating'];
                ?>
                <div class="relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-[28px] bg-ask-ink p-5 sm:min-h-[500px] sm:p-8" data-ask-stories>
                    <div class="absolute inset-0" aria-hidden="true">
                        <?php foreach ($story_backdrops as $bi => $bg) : ?>
                            <div data-ask-story-bg="<?php echo esc_attr((string) $bi); ?>" class="absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] <?php echo $bi === 0 ? 'scale-100 opacity-100' : 'pointer-events-none scale-[1.04] opacity-0'; ?>">
                                <img src="<?php echo esc_url($bg); ?>" alt="" width="1280" height="720" loading="lazy" class="h-full w-full object-cover">
                            </div>
                        <?php endforeach; ?>
                        <div class="absolute inset-0 bg-gradient-to-t from-ask-ink/85 via-ask-ink/40 to-ask-ink/40"></div>
                    </div>
                    <?php if (count($stories_payload) > 1) : ?>
                        <button type="button" data-ask-story-prev aria-label="Testimoni sebelumnya" class="group/prev absolute left-6 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-ask-ink shadow-lg hover:bg-petrol-dark hover:text-white sm:flex ask-arrow-btn">
                            <?php echo ask_theme_icon('arrow-left', 'h-4 w-4'); ?>
                        </button>
                        <button type="button" data-ask-story-next aria-label="Testimoni berikutnya" class="group/next absolute right-6 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-ask-ink shadow-lg hover:bg-petrol-dark hover:text-white sm:flex ask-arrow-btn">
                            <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                        </button>
                    <?php endif; ?>
                    <div class="relative z-10 flex flex-1 items-center justify-center py-6">
                        <div data-ask-story-card class="relative w-full max-w-md rounded-[24px] border-2 border-white/80 bg-white/12 p-2 shadow-2xl ask-slide-next">
                            <div data-ask-story-stars role="img" aria-label="Rating <?php echo esc_attr((string) $rating); ?> dari 5 bintang" class="absolute right-4 top-4 z-10 flex items-center gap-0.5 rounded-full bg-white/95 px-2.5 py-1.5 shadow-lg">
                                <?php for ($i = 0; $i < 5; $i++) : ?>
                                    <svg aria-hidden="true" data-ask-star class="h-3.5 w-3.5 <?php echo $i < $rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'fill-transparent text-[#D4CBC7]'; ?>" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                <?php endfor; ?>
                            </div>
                            <div class="mb-2 aspect-[16/10] overflow-hidden rounded-[16px]">
                                <img data-ask-story-img src="<?php echo esc_url((string) $story['backdrop']); ?>" alt="Ilustrasi transaksi <?php echo esc_attr((string) $story['name']); ?>" width="640" height="400" loading="lazy" class="h-full w-full object-cover ask-image-reveal">
                            </div>
                            <div class="space-y-4 rounded-[16px] bg-surface p-5">
                                <p data-ask-story-quote class="text-sm leading-relaxed text-ask-ink">&ldquo;<?php echo esc_html((string) $story['quote']); ?>&rdquo;</p>
                                <div class="flex items-center justify-between gap-2 border-t border-[#F0EAE7] pt-3">
                                    <div class="flex min-w-0 items-center gap-3">
                                        <span data-ask-story-avatar class="inline-flex shrink-0">
                                            <?php if ($story['avatarUrl'] !== '') : ?>
                                                <img src="<?php echo esc_url((string) $story['avatarUrl']); ?>" alt="Foto <?php echo esc_attr((string) $story['name']); ?>" width="40" height="40" loading="lazy" class="h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover shadow">
                                            <?php else : ?>
                                                <span aria-hidden="true" class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-petrol text-xs font-bold text-white"><?php echo esc_html((string) $story['initials']); ?></span>
                                            <?php endif; ?>
                                        </span>
                                        <div class="min-w-0">
                                            <p data-ask-story-name class="text-xs font-bold text-ask-ink"><?php echo esc_html((string) $story['name']); ?></p>
                                            <p data-ask-story-role class="text-xs text-ask-muted" <?php echo $story['role'] === '' ? 'style="display:none;"' : ''; ?>><?php echo esc_html((string) $story['role']); ?></p>
                                        </div>
                                    </div>
                                    <?php if (count($stories_payload) > 1) : ?>
                                        <div class="flex items-center gap-1.5">
                                            <?php foreach ($stories_payload as $i => $t) : ?>
                                                <button type="button" data-ask-story-dot="<?php echo esc_attr((string) $i); ?>" aria-label="Pilih testimoni <?php echo esc_attr((string) $t['name']); ?>" aria-current="<?php echo $i === 0 ? 'true' : 'false'; ?>" class="h-2 rounded-full transition-all duration-300 <?php echo $i === 0 ? 'w-6 bg-petrol' : 'w-2 bg-[#D4CBC7] hover:bg-seafoam'; ?>"></button>
                                            <?php endforeach; ?>
                                        </div>
                                    <?php endif; ?>
                                </div>
                            </div>
                        </div>
                    </div>
                    <script type="application/json" id="ask-testimonials-data"><?php echo wp_json_encode($stories_payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); ?></script>
                </div>
            <?php else : ?>
                <div class="mx-auto max-w-3xl rounded-[28px] border border-[#EAE2DE] bg-surface p-8 text-center shadow-sm sm:p-10">
                    <p class="font-editorial text-2xl text-petrol">Ulasan Terverifikasi</p>
                    <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted">Kami hanya menayangkan testimoni dari klien yang telah selesai bertransaksi dan memberikan izin publikasi. Ulasan terverifikasi akan tampil otomatis di sini setelah dipublikasikan melalui CMS.</p>
                    <div class="mt-6 flex flex-wrap justify-center gap-3">
                        <a href="<?php echo esc_url(home_url('/tentang-kami/')); ?>" class="inline-flex min-h-11 items-center gap-2 rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press"><span>Pelajari Standar Kami</span></a>
                        <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DDD4CF] bg-canvas px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"><span>Konsultasi Langsung</span></a>
                    </div>
                </div>
            <?php endif; ?>
        </div>
    </section>

    <!-- 7. Artikel + Form Kunjungan -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
                <p class="font-editorial text-3xl text-petrol">Panduan &amp; Edukasi</p>
                <h2 class="font-display text-2xl font-bold text-ask-ink sm:text-3xl">Artikel Properti &amp; Tips KPR</h2>
            </div>
            <div class="flex items-center gap-4 text-sm font-semibold">
                <a href="<?php echo esc_url(home_url('/kontak/#faq')); ?>" class="inline-flex min-h-11 items-center text-ask-muted hover:text-ask-ink">Lihat FAQ</a>
                <a href="<?php echo esc_url(home_url('/artikel/')); ?>" class="inline-flex min-h-11 items-center gap-1.5 text-petrol hover:text-crimson">
                    <span>Semua Artikel</span>
                    <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                </a>
            </div>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
            <?php foreach ($articles as $article) :
                $cover = !empty($article['coverUrl']) ? ask_theme_image((string) $article['coverUrl']) : ask_theme_image('/images/ask-house-cluster.jpg');
                $article_url = home_url('/artikel/' . $article['slug'] . '/');
                ?>
                <article class="group flex flex-col">
                    <a href="<?php echo esc_url($article_url); ?>" class="mb-3.5 block aspect-[16/10] overflow-hidden rounded-[20px] border border-[#EAE2DE] bg-seafoam-soft">
                        <img src="<?php echo esc_url($cover); ?>" alt="<?php echo esc_attr((string) $article['title']); ?>" width="640" height="400" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]">
                    </a>
                    <p class="mb-1 text-xs text-ask-muted"><?php echo esc_html((string) $article['category'] . ' · ' . ask_theme_date((string) $article['publishedAt'])); ?></p>
                    <h3 class="font-display text-base font-bold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
                        <a href="<?php echo esc_url($article_url); ?>" class="hover:underline"><?php echo esc_html((string) $article['title']); ?></a>
                    </h3>
                </article>
            <?php endforeach; ?>
        </div>

        <div id="kunjungan-privat" class="mt-16 grid grid-cols-1 gap-8 rounded-[28px] bg-petrol-dark p-6 text-white shadow-xl shadow-ask-ink/12 sm:p-9 lg:grid-cols-12 lg:p-12">
            <div class="flex flex-col justify-between gap-6 lg:col-span-6">
                <div>
                    <p class="font-editorial text-3xl text-seafoam">Jadwalkan Kunjungan Privat</p>
                    <h2 class="mt-1 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">Ingin survei lokasi atau menitipkan properti Anda?</h2>
                    <p class="mt-3 text-sm leading-relaxed text-white/80">Isi formulir singkat di samping agar tim kami segera menghubungi Anda untuk jadwal survei, konsultasi KPR/legalitas, atau diskusi pemasaran aset.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    <a href="<?php echo esc_url(home_url('/titip-jual/')); ?>" class="inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"><span><?php echo esc_html($cta_secondary); ?></span></a>
                    <?php if ($wa_url !== '') : ?>
                        <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-semibold text-white hover:bg-white/20 ask-press">
                            <?php echo ask_theme_icon('message-circle', 'h-4 w-4 text-seafoam'); ?>
                            <span>Chat WhatsApp</span>
                        </a>
                    <?php else : ?>
                        <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-semibold text-white hover:bg-white/20 ask-press"><span>Halaman Kontak</span></a>
                    <?php endif; ?>
                </div>
            </div>

            <div class="rounded-[22px] bg-surface p-6 text-ask-ink lg:col-span-6">
                <?php if ($notice && $notice['type'] === 'success') : ?>
                    <div role="status" class="space-y-2 rounded-2xl border border-[#CFE4E2] bg-seafoam-soft p-5 text-sm text-ask-ink ask-page-enter">
                        <p class="flex items-center gap-2 font-bold text-petrol-dark">
                            <?php echo ask_theme_icon('check-circle', 'h-5 w-5'); ?>
                            Permintaan Kunjungan Terkirim
                        </p>
                        <p class="text-xs leading-relaxed text-ask-muted"><?php echo esc_html($notice['message']); ?></p>
                    </div>
                <?php else : ?>
                    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" class="space-y-3.5">
                        <input type="hidden" name="action" value="ask_inquiry">
                        <input type="hidden" name="jenis" value="survei">
                        <input type="hidden" name="redirect_to" value="<?php echo esc_url(home_url('/#kunjungan-privat')); ?>">
                        <?php wp_nonce_field('ask_inquiry_form', 'ask_inquiry_nonce'); ?>
                        <span aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;">
                            <label for="home-visit-website">Website</label>
                            <input type="text" id="home-visit-website" name="website" value="" tabindex="-1" autocomplete="off">
                        </span>
                        <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div>
                                <label for="home-visit-nama" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nama Lengkap *</label>
                                <input id="home-visit-nama" name="nama" type="text" required minlength="2" maxlength="120" placeholder="Nama Anda" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol">
                            </div>
                            <div>
                                <label for="home-visit-wa" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nomor WhatsApp *</label>
                                <input id="home-visit-wa" name="whatsapp" type="tel" required placeholder="0812xxxxxxxx" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm tabular-nums text-ask-ink focus:border-petrol">
                            </div>
                        </div>
                        <div>
                            <label for="home-visit-catatan" class="mb-1.5 block text-xs font-semibold text-ask-ink">Kebutuhan / Rencana Jadwal Survei (Opsional)</label>
                            <textarea id="home-visit-catatan" name="catatan" rows="2" maxlength="2000" placeholder="Contoh: Rumah 3 KT di Jakarta Selatan, survei akhir pekan" class="w-full rounded-[18px] border border-[#E6DDD9] bg-canvas px-4 py-3 text-sm text-ask-ink focus:border-petrol"></textarea>
                        </div>
                        <label class="flex items-start gap-2.5 text-xs leading-relaxed text-ask-muted">
                            <input type="checkbox" name="persetujuan" value="1" required class="mt-0.5 h-4 w-4 shrink-0 accent-petrol">
                            <span><?php echo esc_html($settings['privacy']); ?></span>
                        </label>
                        <?php if ($notice && $notice['type'] === 'error') : ?>
                            <div role="alert" class="space-y-2 rounded-xl border border-crimson/30 bg-[#FFF0EF] px-3.5 py-2.5 text-xs text-crimson">
                                <p><?php echo esc_html($notice['message']); ?></p>
                                <?php if ($wa_url !== '') : ?>
                                    <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-block font-semibold text-petrol-dark underline">Atau kirim langsung melalui WhatsApp</a>
                                <?php endif; ?>
                            </div>
                        <?php endif; ?>
                        <button type="submit" class="inline-flex h-12 w-full items-center justify-center rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press">Kirim Permintaan Kunjungan</button>
                    </form>
                <?php endif; ?>
            </div>
        </div>
    </section>
</div>
<?php
get_footer();
