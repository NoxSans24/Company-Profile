<?php
if (!defined('ABSPATH')) {
    exit;
}
$ask_wa_number = ask_theme_setting('whatsapp_number');
$ask_is_detail = is_singular('properti');
$ask_pos = $ask_is_detail ? 'bottom-20 lg:bottom-5' : 'bottom-5';
$ask_icon = ask_theme_image('/images/logo-ask-icon.png');
$ask_topics = [
    ['label' => 'Cari / Beli Properti', 'text' => 'Halo Amanah Selaras Karya, saya ingin berkonsultasi untuk mencari properti yang sesuai kebutuhan.'],
    ['label' => 'Jadwalkan Survei', 'text' => 'Halo Amanah Selaras Karya, saya ingin menjadwalkan survei lokasi properti.'],
    ['label' => 'Titip Jual / Sewa', 'text' => 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan titip jual / sewa properti.'],
    ['label' => 'Konsultasi KPR', 'text' => 'Halo Amanah Selaras Karya, saya ingin bertanya mengenai panduan dan bantuan proses KPR.'],
    ['label' => 'Lainnya', 'text' => 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai keperluan properti lainnya.'],
];
$ask_topic_json = [];
foreach ($ask_topics as $i => $topic) {
    $ask_topic_json[] = [
        'label' => $topic['label'],
        'wa' => ask_theme_whatsapp($ask_wa_number, $topic['text']),
    ];
}
?>
<div class="fixed left-4 z-40 flex flex-col items-start gap-2.5 sm:left-5 <?php echo esc_attr($ask_pos); ?>" data-ask-wa-root data-ask-topics="<?php echo esc_attr((string) wp_json_encode($ask_topic_json)); ?>">
    <div id="ask-wa-popup" role="dialog" aria-label="Popup konsultasi WhatsApp" class="hidden w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-surface shadow-2xl shadow-ask-ink/15 ask-card-enter">
        <div class="flex items-center justify-between bg-petrol-dark px-5 py-3.5 text-white">
            <div class="flex items-center gap-2.5">
                <img src="<?php echo esc_url($ask_icon); ?>" alt="" aria-hidden="true" width="28" height="28" class="h-8 w-8 rounded-full bg-canvas p-1 object-contain">
                <div>
                    <p class="font-display text-sm font-bold leading-tight">Amanah Selaras Karya</p>
                    <p class="text-[11px] text-seafoam">Konsultasi &amp; Survei Properti</p>
                </div>
            </div>
            <button type="button" id="ask-wa-close" aria-label="Tutup popup WhatsApp" class="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 hover:bg-white/15">
                <?php echo ask_theme_icon('x', 'h-4 w-4'); ?>
            </button>
        </div>

        <div class="space-y-3.5 p-5">
            <p class="text-xs leading-relaxed text-ask-muted">Pilih topik untuk langsung terhubung dengan penasihat properti kami:</p>

            <div id="ask-wa-topics" class="flex flex-wrap gap-1.5">
                <?php foreach ($ask_topics as $idx => $topic) : ?>
                    <button
                        type="button"
                        data-ask-wa-topic="<?php echo esc_attr((string) $idx); ?>"
                        class="min-h-10 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ask-press <?php echo $idx === 0 ? 'bg-petrol text-white' : 'border border-[#E5DDD9] bg-canvas text-ask-ink hover:border-seafoam'; ?>"
                    ><?php echo esc_html($topic['label']); ?></button>
                <?php endforeach; ?>
            </div>

            <div>
                <label for="wa-popup-note" class="mb-1.5 block text-[11px] font-semibold text-ask-ink">Pesan Tambahan (Opsional)</label>
                <textarea id="wa-popup-note" rows="2" placeholder="Contoh: lokasi yang dicari atau jadwal survei" class="w-full rounded-2xl border border-[#E6DDD9] bg-canvas px-3.5 py-2.5 text-xs text-ask-ink placeholder:text-ask-muted"></textarea>
            </div>

            <div id="ask-wa-action" data-ask-wa-fallback="<?php echo $ask_wa_number === '' ? '1' : '0'; ?>">
                <?php if ($ask_wa_number !== '') : ?>
                    <a id="ask-wa-link" href="<?php echo esc_url($ask_topic_json[0]['wa']); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-crimson-hover ask-press">
                        <?php echo ask_theme_icon('send', 'h-3.5 w-3.5'); ?>
                        <span>Mulai Chat di WhatsApp</span>
                    </a>
                <?php else : ?>
                    <div class="space-y-2">
                        <p class="text-[11px] text-ask-muted">Nomor WhatsApp resmi belum diatur di WordPress CMS. Anda dapat mengirim pesan melalui halaman Kontak.</p>
                        <a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="inline-flex h-11 w-full items-center justify-center rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">Buka Halaman Kontak</a>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <button type="button" id="ask-wa-trigger" aria-expanded="false" aria-label="Buka konsultasi WhatsApp" class="flex h-12 w-12 items-center justify-center rounded-full bg-crimson text-white shadow-lg shadow-ask-ink/20 hover:scale-105 hover:bg-crimson-hover ask-press">
        <?php echo ask_theme_icon('message-circle', 'h-5 w-5'); ?>
    </button>
</div>

<div class="fixed right-4 z-40 sm:right-5 <?php echo esc_attr($ask_pos); ?>">
    <button type="button" id="ask-scroll-top" aria-label="Kembali ke atas" class="hidden h-11 w-11 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-md hover:border-petrol-dark hover:bg-petrol-dark hover:text-white ask-arrow-btn ask-fade-in">
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
    </button>
</div>
