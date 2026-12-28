<?php
if (!defined('ABSPATH')) {
    exit;
}
$ask_wa_number = ask_theme_setting('whatsapp_number');
$ask_address = ask_theme_setting('address');
$ask_office_hours = ask_theme_setting('office_hours');
$ask_wa_href = $ask_wa_number !== ''
    ? ask_theme_whatsapp($ask_wa_number, 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai kebutuhan properti dan jadwal survei lokasi.')
    : '';
$ask_logo = ask_theme_image(ask_theme_setting('logo_url') ?: '/images/logo-ask.png');

$ask_nav_items = [
    ['url' => home_url('/'), 'label' => 'Beranda', 'key' => 'home'],
    ['url' => home_url('/katalog/'), 'label' => 'Katalog', 'key' => 'katalog'],
    ['url' => home_url('/titip-jual/'), 'label' => 'Titip Jual', 'key' => 'titip-jual'],
    ['url' => home_url('/tentang-kami/'), 'label' => 'Tentang', 'key' => 'tentang-kami'],
    ['url' => home_url('/artikel/'), 'label' => 'Artikel', 'key' => 'artikel'],
    ['url' => home_url('/kontak/'), 'label' => 'FAQ & Kontak', 'key' => 'kontak'],
];
$ask_active_map = [
    'home' => is_front_page(),
    'katalog' => is_page('katalog') || is_singular('properti') || is_post_type_archive('properti'),
    'titip-jual' => is_page('titip-jual'),
    'tentang-kami' => is_page('tentang-kami'),
    'artikel' => is_home() || is_singular('post') || is_page('artikel'),
    'kontak' => is_page('kontak'),
];
$ask_mobile_nav_items = [
    ['number' => '01', 'url' => home_url('/'), 'label' => 'Beranda', 'subtitle' => 'Ringkasan & pilihan utama', 'key' => 'home'],
    ['number' => '02', 'url' => home_url('/katalog/'), 'label' => 'Katalog', 'subtitle' => 'Cari hunian, ruko & kavling', 'key' => 'katalog'],
    ['number' => '03', 'url' => home_url('/titip-jual/'), 'label' => 'Titip Jual', 'subtitle' => 'Pasarkan aset Anda', 'key' => 'titip-jual'],
    ['number' => '04', 'url' => home_url('/tentang-kami/'), 'label' => 'Tentang', 'subtitle' => 'Profil & standar legalitas', 'key' => 'tentang-kami'],
    ['number' => '05', 'url' => home_url('/kontak/'), 'label' => 'FAQ & Kontak', 'subtitle' => 'Pertanyaan umum, kantor & survei', 'key' => 'kontak'],
];
$ask_is_artikel_active = (bool) $ask_active_map['artikel'];
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" type="image/png" href="<?php echo esc_url(ask_theme_image('/images/logo-ask-icon.png')); ?>">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <?php wp_head(); ?>
</head>
<body <?php body_class('flex min-h-screen flex-col bg-canvas text-ask-ink antialiased'); ?>>
<?php wp_body_open(); ?>
<a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#18292F] focus:px-4 focus:py-2 focus:text-white">Lewati ke konten utama</a>

<header
    id="ask-site-header"
    class="sticky top-0 z-40 border-b border-[#ECE3DF]/80 bg-[#FFF7F5]/82 backdrop-blur-lg transition-[background-color,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
>
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:gap-8 lg:px-8">
        <a href="<?php echo esc_url(home_url('/')); ?>" class="flex shrink-0 items-center whitespace-nowrap rounded-full ask-press" aria-label="Ke beranda Amanah Selaras Karya">
            <img src="<?php echo esc_url($ask_logo); ?>" alt="Logo PT Amanah Selaras Karya" width="150" height="44" class="h-9 w-auto max-w-[190px] select-none object-contain mix-blend-multiply sm:h-10 sm:max-w-[210px]" referrerpolicy="no-referrer">
        </a>

        <nav id="ask-desktop-nav" aria-label="Navigasi utama" class="relative hidden items-center gap-5 md:flex lg:gap-7">
            <?php foreach ($ask_nav_items as $item) :
                $active = !empty($ask_active_map[$item['key']]);
                ?>
                <a
                    href="<?php echo esc_url($item['url']); ?>"
                    <?php echo $active ? 'aria-current="page"' : ''; ?>
                    data-ask-nav-key="<?php echo esc_attr($item['key']); ?>"
                    class="relative shrink-0 whitespace-nowrap py-1.5 font-display text-sm font-medium transition-colors ask-press <?php echo $active ? 'text-[#18292F]' : 'text-[#526770] hover:text-[#18292F]'; ?>"
                ><?php echo esc_html($item['label']); ?></a>
            <?php endforeach; ?>
            <span id="ask-nav-underline" aria-hidden="true" class="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[#DB1B1A] opacity-0 transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]" style="width:0;transform:translate3d(0,0,0);opacity:0;"></span>
        </nav>

        <div class="flex shrink-0 items-center gap-2.5 md:hidden">
            <button
                type="button"
                id="ask-menu-open"
                aria-label="Buka menu navigasi"
                aria-expanded="false"
                aria-controls="mobile-nav-sheet"
                class="inline-flex h-11 items-center gap-2.5 rounded-full border border-[#E3DAD6] bg-white/90 pl-4 pr-3.5 font-display text-xs font-semibold tracking-wide text-[#18292F] shadow-xs transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#2B687B] ask-press"
            >
                <span id="ask-menu-open-label">Menu</span>
                <span class="relative block h-3 w-4" aria-hidden="true">
                    <span data-ask-menu-line-1 class="absolute left-0 top-1/2 -mt-[0.875px] block h-[1.75px] w-4 -translate-y-[3.25px] rounded-full bg-[#18292F] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"></span>
                    <span data-ask-menu-line-2 class="absolute right-0 top-1/2 -mt-[0.875px] block h-[1.75px] w-2.5 translate-y-[3.25px] rounded-full bg-[#DB1B1A] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"></span>
                </span>
            </button>
        </div>
    </div>
</header>

<!-- Mobile navigation sheet -->
<div id="ask-mobile-overlay" data-state="closed" aria-hidden="true" class="fixed inset-0 z-50 bg-[#18292F]/45 backdrop-blur-sm ask-sheet-backdrop md:hidden" style="display:none;"></div>
<div
    id="mobile-nav-sheet"
    data-state="closed"
    role="dialog"
    aria-modal="true"
    aria-label="Menu navigasi Amanah Selaras Karya"
    aria-hidden="true"
    class="fixed inset-0 z-50 flex flex-col overflow-x-hidden overflow-y-auto bg-[#FFF7F5] focus:outline-none ask-sheet-panel md:hidden"
    style="display:none;"
>
    <div class="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#8CC7C3]/25 blur-3xl" aria-hidden="true"></div>
    <div class="pointer-events-none absolute -left-16 bottom-24 h-56 w-56 rounded-full bg-[#DB1B1A]/6 blur-3xl" aria-hidden="true"></div>

    <div class="relative z-10 flex h-14 shrink-0 items-center justify-between border-b border-[#ECE3DF] px-4 sm:px-5">
        <a href="<?php echo esc_url(home_url('/')); ?>" class="flex shrink-0 items-center ask-press" aria-label="Ke beranda Amanah Selaras Karya">
            <img src="<?php echo esc_url($ask_logo); ?>" alt="Logo PT Amanah Selaras Karya" width="140" height="40" class="h-8 w-auto select-none object-contain mix-blend-multiply sm:h-9" referrerpolicy="no-referrer">
        </a>
        <button type="button" id="ask-menu-close" aria-label="Tutup menu" class="flex h-10 w-10 items-center justify-center rounded-full bg-[#18292F] text-white shadow-sm hover:bg-[#DB1B1A] ask-arrow-btn sm:h-11 sm:w-11">
            <?php echo ask_theme_icon('x', 'h-4 w-4', 2.2); ?>
        </button>
    </div>

    <div class="relative z-10 flex flex-1 flex-col justify-between gap-4 px-4 pb-5 pt-4 sm:px-5">
        <div>
            <p class="mb-2.5 font-editorial text-lg leading-tight text-[#2B687B]">Navigasi Utama</p>

            <nav class="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]" aria-label="Navigasi seluler">
                <?php foreach ($ask_mobile_nav_items as $idx => $item) :
                    $active = !empty($ask_active_map[$item['key']]);
                    ?>
                    <a
                        href="<?php echo esc_url($item['url']); ?>"
                        data-ask-mobile-item
                        data-delay="<?php echo esc_attr((string) (60 + $idx * 45)); ?>"
                        class="group flex w-full items-center justify-between gap-3 py-2.5 text-left ask-press"
                    >
                        <div class="flex min-w-0 items-baseline gap-3">
                            <span class="text-[10px] font-bold tabular-nums tracking-wider <?php echo $active ? 'text-[#DB1B1A]' : 'text-[#526770]'; ?>"><?php echo esc_html($item['number']); ?></span>
                            <div class="min-w-0">
                                <span class="block font-display text-base font-semibold leading-tight tracking-tight transition-colors <?php echo $active ? 'text-[#DB1B1A]' : 'text-[#18292F] group-hover:text-[#2B687B]'; ?>"><?php echo esc_html($item['label']); ?></span>
                                <span class="block truncate text-[11px] leading-snug text-[#526770]"><?php echo esc_html($item['subtitle']); ?></span>
                            </div>
                        </div>
                        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] <?php echo $active ? 'bg-[#DB1B1A] text-white' : 'border border-[#E3DAD6] bg-white text-[#18292F] group-hover:bg-[#18292F] group-hover:text-white'; ?>">
                            <?php echo ask_theme_icon('arrow-up-right', 'h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:h-4 sm:w-4'); ?>
                        </span>
                    </a>
                <?php endforeach; ?>
            </nav>

            <div data-ask-mobile-item data-delay="300" class="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
                <a href="<?php echo esc_url(home_url('/artikel/')); ?>" class="flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition-all ask-press sm:px-3.5 sm:py-3 <?php echo $ask_is_artikel_active ? 'border-[#8CC7C3] bg-[#E8F4F3] text-[#1C4856]' : 'border-[#EAE2DE] bg-white text-[#18292F] hover:border-[#8CC7C3]'; ?>">
                    <?php echo ask_theme_icon('book-open', 'h-4 w-4 shrink-0 text-[#2B687B]', 1.9); ?>
                    <span class="min-w-0">
                        <span class="block truncate text-[11px] font-bold leading-snug sm:text-xs">Artikel &amp; Tips</span>
                        <span class="mt-0.5 block truncate text-[10px] leading-snug text-[#526770] sm:text-[11px]">Edukasi KPR &amp; legal</span>
                    </span>
                </a>
                <a href="<?php echo esc_url(home_url('/kontak/#faq')); ?>" class="flex items-center gap-2 rounded-2xl border border-[#EAE2DE] bg-white px-3 py-2.5 text-left text-[#18292F] transition-all hover:border-[#8CC7C3] ask-press sm:px-3.5 sm:py-3">
                    <?php echo ask_theme_icon('help-circle', 'h-4 w-4 shrink-0 text-[#DB1B1A]', 1.9); ?>
                    <span class="min-w-0">
                        <span class="block truncate text-[11px] font-bold leading-snug sm:text-xs">FAQ</span>
                        <span class="mt-0.5 block truncate text-[10px] leading-snug text-[#526770] sm:text-[11px]">Pertanyaan umum</span>
                    </span>
                </a>
            </div>
        </div>

        <div data-ask-mobile-item data-delay="340" class="space-y-3 rounded-[22px] bg-[#1C4856] p-5 text-white shadow-xl shadow-[#18292F]/18">
            <div>
                <p class="font-editorial text-xl leading-tight text-[#8CC7C3]">Siap Survei Lokasi?</p>
                <p class="mt-1 text-xs leading-snug text-white/80"><?php echo esc_html($ask_office_hours !== '' ? $ask_office_hours : 'Jadwalkan survei lokasi & konsultasi properti bersama tim kami.'); ?></p>
            </div>

            <?php if ($ask_wa_href !== '') : ?>
                <a href="<?php echo esc_url($ask_wa_href); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#DB1B1A] text-[11px] font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#B51413] ask-press">
                    <?php echo ask_theme_icon('message-circle', 'h-4 w-4 shrink-0'); ?>
                    <span>Konsultasi via WhatsApp</span>
                    <?php echo ask_theme_icon('arrow-up-right', 'h-3.5 w-3.5 shrink-0'); ?>
                </a>
            <?php else : ?>
                <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#DB1B1A] text-[11px] font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#B51413] ask-press">
                    <?php echo ask_theme_icon('message-circle', 'h-4 w-4 shrink-0'); ?>
                    <span>Hubungi Tim Kami</span>
                    <?php echo ask_theme_icon('arrow-up-right', 'h-3.5 w-3.5 shrink-0'); ?>
                </a>
            <?php endif; ?>

            <?php if ($ask_wa_number !== '' || $ask_address !== '') : ?>
                <div class="flex items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-[11px] text-white/85">
                    <?php if ($ask_wa_number !== '') : ?>
                        <a href="tel:+<?php echo esc_attr(preg_replace('/[^0-9]/', '', $ask_wa_number)); ?>" class="inline-flex shrink-0 items-center gap-1.5 tabular-nums hover:text-white">
                            <?php echo ask_theme_icon('phone', 'h-3.5 w-3.5 text-[#8CC7C3]'); ?>
                            <span>+<?php echo esc_html($ask_wa_number); ?></span>
                        </a>
                    <?php endif; ?>
                    <?php if ($ask_address !== '') : ?>
                        <span class="min-w-0 truncate text-white/70"><?php echo esc_html($ask_address); ?></span>
                    <?php endif; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
</div>
<main id="main-content" class="flex-1"><div class="ask-page-enter">
