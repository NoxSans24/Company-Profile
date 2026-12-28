<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

$wa = ask_theme_setting('whatsapp_number');
$wa_default_msg = ask_theme_setting('whatsapp_default_message');
$wa_url = $wa !== '' ? ask_theme_whatsapp($wa, $wa_default_msg) : '';
$email = ask_theme_setting('email');
$address = ask_theme_setting('address');
$office_hours = ask_theme_setting('office_hours');
$privacy = ask_theme_setting('privacy_notice');

$social_links = array_values(array_filter([
    ['label' => 'Instagram', 'url' => ask_theme_setting('instagram_url')],
    ['label' => 'Facebook', 'url' => ask_theme_setting('facebook_url')],
    ['label' => 'YouTube / TikTok', 'url' => ask_theme_setting('youtube_url')],
], fn($s) => $s['url'] !== ''));

$quick_topics = [
    'Konsultasi Beli Properti',
    'Jadwal Survei Lokasi',
    'Sewa Properti / Komersial',
    'Bantuan Proses KPR & Legalitas',
    'Titip Jual / Pemasaran Aset',
];

$ask_code = isset($_GET['ask_code']) ? sanitize_key((string) $_GET['ask_code']) : '';
$notice = (function_exists('ask_public_form_notice') && !in_array($ask_code, ['newsletter_ok', 'email'], true))
    ? ask_public_form_notice()
    : null;

$faqs = ask_theme_faqs();
$faq_categories = ['Semua'];
foreach ($faqs as $f) {
    $cat = trim((string) ($f['category'] ?? '')) ?: 'Umum';
    if (!in_array($cat, $faq_categories, true)) {
        $faq_categories[] = $cat;
    }
}
$first_faq_id = !empty($faqs) ? (int) $faqs[0]['id'] : 0;
?>
<div class="overflow-x-clip bg-canvas">
    <!-- 1. Centered Editorial Hero with Soft Mist Backdrop -->
    <section class="pb-6 pt-8 sm:pt-12">
        <div class="mx-auto mb-4 max-w-3xl px-4 text-center sm:px-6">
            <h1 class="text-balance leading-[1.06] text-ask-ink">
                <span class="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[62px]">Mari Berdiskusi</span>
                <span class="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">Kontak Resmi &amp; Pertanyaan Umum</span>
            </h1>
            <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted sm:text-[15px]">
                Tim kami siap merespon pertanyaan ketersediaan unit, survei lokasi, pendampingan KPR/legalitas, serta pemasaran aset properti Anda.
            </p>
        </div>

        <div class="relative w-full">
            <div class="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 sm:h-28" style="background: linear-gradient(to bottom, #FFF7F5 0%, rgba(255,247,245,0.72) 30%, rgba(255,247,245,0) 100%);" aria-hidden="true"></div>
            <svg viewBox="0 0 1440 80" preserveAspectRatio="none" class="pointer-events-none absolute -top-px left-0 z-10 h-12 w-full sm:h-16" aria-hidden="true">
                <path d="M0,0 L1440,0 L1440,22 C1120,76 820,44 720,48 C520,56 260,82 0,24 Z" fill="#FFF7F5"></path>
            </svg>

            <div class="relative h-60 w-full overflow-hidden sm:h-72">
                <img src="<?php echo esc_url(ask_theme_image('/images/ask-apartment.jpg')); ?>" alt="Ruang konsultasi klien PT Amanah Selaras Karya" width="1440" height="600" fetchpriority="high" class="h-full w-full object-cover object-center">
                <div class="absolute inset-0 bg-gradient-to-b from-petrol-dark/40 via-ask-ink/35 to-ask-ink/65" aria-hidden="true"></div>
            </div>

            <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24" style="background: linear-gradient(to top, #FFF7F5 0%, rgba(255,247,245,0.5) 45%, rgba(255,247,245,0) 100%);" aria-hidden="true"></div>
        </div>
    </section>

    <!-- 2. Floating Contact Cards -->
    <section id="hubungi-kami" class="relative z-20 mx-auto -mt-32 max-w-7xl px-4 pb-16 sm:-mt-36 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <!-- Left Concierge Info Card -->
            <div class="space-y-6 lg:col-span-5">
                <div class="space-y-6 overflow-hidden rounded-[28px] bg-petrol-dark p-6 text-white shadow-2xl shadow-ask-ink/12 sm:p-8">
                    <div>
                        <p class="font-editorial text-2xl text-seafoam sm:text-3xl">Kontak Resmi</p>
                        <h2 class="mt-0.5 font-display text-xl font-bold sm:text-2xl">Terhubung dengan Penasihat Kami</h2>
                    </div>

                    <div class="divide-y divide-white/15">
                        <div class="flex items-start gap-3.5 pb-4">
                            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white shadow-sm">
                                <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                            </span>
                            <div>
                                <h3 class="text-xs font-semibold text-white/75">WhatsApp Layanan Klien</h3>
                                <?php if ($wa_url !== '') : ?>
                                    <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="mt-0.5 inline-block text-sm font-bold tabular-nums text-white hover:text-seafoam">+<?php echo esc_html($wa); ?></a>
                                <?php else : ?>
                                    <p class="mt-0.5 text-xs text-white/75">Nomor WhatsApp akan tampil setelah diatur di WordPress CMS.</p>
                                <?php endif; ?>
                            </div>
                        </div>

                        <?php if ($email !== '') : ?>
                            <div class="flex items-start gap-3.5 py-4">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                                    <?php echo ask_theme_icon('mail', 'h-4 w-4'); ?>
                                </span>
                                <div class="min-w-0">
                                    <h3 class="text-xs font-semibold text-white/75">Email Resmi</h3>
                                    <a href="mailto:<?php echo esc_attr($email); ?>" class="mt-0.5 block break-all text-sm font-medium text-white hover:text-seafoam"><?php echo esc_html($email); ?></a>
                                </div>
                            </div>
                        <?php endif; ?>

                        <?php if ($address !== '') : ?>
                            <div class="flex items-start gap-3.5 py-4">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                                    <?php echo ask_theme_icon('map-pin', 'h-4 w-4'); ?>
                                </span>
                                <div>
                                    <h3 class="text-xs font-semibold text-white/75">Alamat Kantor</h3>
                                    <p class="mt-0.5 text-sm font-medium leading-relaxed text-white"><?php echo esc_html($address); ?></p>
                                </div>
                            </div>
                        <?php endif; ?>

                        <?php if ($office_hours !== '') : ?>
                            <div class="flex items-start gap-3.5 pt-4">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                                    <?php echo ask_theme_icon('clock', 'h-4 w-4'); ?>
                                </span>
                                <div>
                                    <h3 class="text-xs font-semibold text-white/75">Jam Operasional</h3>
                                    <p class="mt-0.5 text-sm font-medium text-white"><?php echo esc_html($office_hours); ?></p>
                                </div>
                            </div>
                        <?php endif; ?>
                    </div>

                    <?php if (!empty($social_links)) : ?>
                        <div class="border-t border-white/15 pt-4">
                            <p class="mb-2.5 text-xs font-semibold text-seafoam">Media Sosial Resmi</p>
                            <div class="flex flex-wrap gap-2">
                                <?php foreach ($social_links as $s) : ?>
                                    <a href="<?php echo esc_url($s['url']); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-xs font-semibold text-white hover:bg-white/22">
                                        <span><?php echo esc_html($s['label']); ?></span>
                                        <?php echo ask_theme_icon('external-link', 'h-3 w-3'); ?>
                                    </a>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php endif; ?>
                </div>

                <a href="#faq" class="flex items-center justify-between gap-4 rounded-[24px] border border-[#CFE4E2] bg-seafoam-soft p-5 text-ask-ink transition-colors hover:border-petrol ask-press">
                    <div>
                        <p class="text-xs font-semibold text-petrol">Butuh Jawaban Cepat?</p>
                        <p class="mt-0.5 font-display text-base font-bold text-ask-ink">Lihat Pertanyaan Umum (FAQ) di Bawah</p>
                    </div>
                    <?php echo ask_theme_icon('arrow-right', 'h-4 w-4 shrink-0 text-petrol'); ?>
                </a>
            </div>

            <!-- Right Consultation Form Card -->
            <div class="lg:col-span-7">
                <?php if ($notice && $notice['type'] === 'success') : ?>
                    <div role="status" class="space-y-6 rounded-[28px] border border-[#CFE4E2] bg-surface p-7 shadow-2xl shadow-ask-ink/8 sm:p-10 ask-page-enter">
                        <div class="flex items-start gap-4">
                            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-seafoam-soft text-petrol">
                                <?php echo ask_theme_icon('check-circle', 'h-6 w-6'); ?>
                            </span>
                            <div>
                                <p class="font-editorial text-2xl leading-none text-petrol">Pesan Terkirim</p>
                                <h2 class="mt-1 font-display text-2xl font-bold text-ask-ink sm:text-3xl">Terima Kasih Telah Menghubungi Kami</h2>
                                <p class="mt-2 text-sm leading-relaxed text-ask-muted"><?php echo esc_html($notice['message']); ?></p>
                            </div>
                        </div>

                        <div class="flex flex-col gap-3 sm:flex-row">
                            <?php if ($wa_url !== '') : ?>
                                <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                                    <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                                    <span>Lanjutkan via WhatsApp</span>
                                </a>
                            <?php endif; ?>
                            <a href="<?php echo esc_url(home_url('/kontak/#hubungi-kami')); ?>" class="inline-flex min-h-12 items-center justify-center rounded-full bg-seafoam-soft px-6 text-xs font-semibold text-petrol-dark hover:bg-seafoam-light ask-press">Kirim Pesan Lain</a>
                        </div>
                    </div>
                <?php else : ?>
                    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" class="space-y-6 rounded-[28px] border border-[#EAE2DE] bg-surface p-6 shadow-2xl shadow-ask-ink/8 sm:p-9">
                        <input type="hidden" name="action" value="ask_inquiry">
                        <input type="hidden" name="jenis" value="kontak">
                        <input type="hidden" name="topik" value="<?php echo esc_attr($quick_topics[0]); ?>" data-ask-topic-input>
                        <input type="hidden" name="redirect_to" value="<?php echo esc_url(home_url('/kontak/#hubungi-kami')); ?>">
                        <?php wp_nonce_field('ask_inquiry_form', 'ask_inquiry_nonce'); ?>
                        <span aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;">
                            <label for="kt-website">Website</label>
                            <input type="text" id="kt-website" name="website" value="" tabindex="-1" autocomplete="off">
                        </span>

                        <div class="border-b border-[#F0EAE7] pb-5">
                            <p class="font-editorial text-2xl leading-none text-petrol">Respon Cepat &amp; Ramah</p>
                            <h2 class="mt-1 font-display text-2xl font-bold text-ask-ink">Formulir Konsultasi Cepat</h2>
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label for="kt-nama" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nama Lengkap *</label>
                                <input id="kt-nama" name="nama" type="text" required minlength="2" maxlength="120" placeholder="Nama Anda" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                            </div>

                            <div>
                                <label for="kt-wa" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nomor WhatsApp *</label>
                                <input id="kt-wa" name="whatsapp" type="tel" required placeholder="0812xxxxxxxx" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm tabular-nums text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                            </div>
                        </div>

                        <div>
                            <p class="mb-2 text-xs font-semibold text-ask-ink">Pilih Keperluan</p>
                            <div class="flex flex-wrap gap-2" data-ask-topic-group>
                                <?php foreach ($quick_topics as $idx => $topic) :
                                    $active = $idx === 0;
                                    ?>
                                    <button
                                        type="button"
                                        data-ask-topic="<?php echo esc_attr($topic); ?>"
                                        aria-pressed="<?php echo $active ? 'true' : 'false'; ?>"
                                        class="min-h-10 rounded-full border px-4 text-xs font-semibold transition-all duration-200 ask-press <?php echo $active ? 'border-petrol bg-petrol text-white shadow-xs' : 'border-ask-border bg-canvas text-[#425A63] hover:border-seafoam'; ?>"
                                    ><?php echo esc_html($topic); ?></button>
                                <?php endforeach; ?>
                            </div>
                        </div>

                        <div>
                            <label for="kt-catatan" class="mb-1.5 block text-xs font-semibold text-ask-ink">Pesan / Kriteria Properti</label>
                            <textarea id="kt-catatan" name="catatan" rows="4" maxlength="2000" placeholder="Ceritakan lokasi yang diinginkan, kisaran anggaran, atau pertanyaan Anda..." class="w-full resize-y rounded-[20px] border border-[#E6DDD9] bg-canvas px-4 py-3.5 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"></textarea>
                        </div>

                        <label class="flex items-start gap-2.5 text-xs leading-relaxed text-ask-muted">
                            <input type="checkbox" name="persetujuan" value="1" required class="mt-0.5 h-4 w-4 shrink-0 accent-petrol">
                            <span><?php echo esc_html($privacy); ?></span>
                        </label>

                        <?php if ($notice && $notice['type'] === 'error') : ?>
                            <div role="alert" class="space-y-1.5 rounded-2xl border border-crimson/30 bg-[#FFF0EF] p-4 text-xs text-crimson">
                                <p><?php echo esc_html($notice['message']); ?></p>
                                <?php if ($wa_url !== '') : ?>
                                    <a href="<?php echo esc_url($wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-block font-semibold text-petrol-dark underline">Atau hubungi langsung melalui WhatsApp</a>
                                <?php endif; ?>
                            </div>
                        <?php endif; ?>

                        <button type="submit" class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press">
                            <span>Kirim Pesan Konsultasi</span>
                            <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                        </button>
                    </form>
                <?php endif; ?>
            </div>
        </div>
    </section>

    <!-- 3. Integrated FAQ Section -->
    <section id="faq" aria-labelledby="heading-faq" class="mx-auto max-w-7xl border-t border-ask-border px-4 py-14 sm:px-6 lg:px-8 lg:py-20" data-ask-faq-root>
        <div class="flex flex-col gap-5 <?php echo count($faq_categories) <= 4 ? 'md:flex-row md:items-end md:justify-between md:gap-6' : ''; ?>">
            <div>
                <p class="font-editorial text-3xl text-petrol sm:text-4xl">Pertanyaan Umum (FAQ)</p>
                <h2 id="heading-faq" class="mt-1 font-display text-2xl font-bold text-ask-ink sm:text-3xl">Seputar Alur Transaksi, Survei, Legalitas &amp; KPR</h2>
            </div>

            <?php if (count($faq_categories) > 1) : ?>
                <div class="no-scrollbar min-w-0 max-w-full overflow-x-auto pb-1">
                    <?php
                    ask_theme_sliding_tabs(
                        array_map(fn($cat) => ['id' => $cat, 'label' => $cat], $faq_categories),
                        'Semua',
                        ['ariaLabel' => 'Filter topik FAQ', 'size' => 'sm', 'attr' => 'data-ask-faq-cat']
                    );
                    ?>
                </div>
            <?php endif; ?>
        </div>

        <?php if (empty($faqs)) : ?>
            <div class="mt-8 rounded-[26px] border border-dashed border-ask-border bg-surface px-6 py-12 text-center">
                <p class="font-display text-base font-bold text-ask-ink">Belum Ada FAQ</p>
                <p class="mt-1.5 text-xs leading-relaxed text-ask-muted">Pertanyaan umum akan tampil di sini setelah dipublikasikan melalui WordPress CMS.</p>
            </div>
        <?php else : ?>
            <div class="mt-8 divide-y divide-ask-border rounded-[26px] border border-[#EAE2DE] bg-surface px-5 sm:px-8 ask-fade-in">
                <?php foreach ($faqs as $faq) :
                    $faq_id = (int) $faq['id'];
                    $faq_cat = trim((string) ($faq['category'] ?? '')) ?: 'Umum';
                    $is_open = $faq_id === $first_faq_id;
                    ?>
                    <div data-ask-faq-item data-cat="<?php echo esc_attr($faq_cat); ?>">
                        <button
                            type="button"
                            data-ask-faq-btn="<?php echo esc_attr((string) $faq_id); ?>"
                            aria-expanded="<?php echo $is_open ? 'true' : 'false'; ?>"
                            class="group flex w-full items-center justify-between gap-4 py-5 text-left"
                        >
                            <div>
                                <?php if ($faq_cat !== '') : ?>
                                    <p class="mb-1 text-xs font-semibold text-petrol"><?php echo esc_html($faq_cat); ?></p>
                                <?php endif; ?>
                                <h3 class="font-display text-base font-bold text-ask-ink transition-colors group-hover:text-petrol sm:text-lg"><?php echo esc_html((string) $faq['question']); ?></h3>
                            </div>
                            <?php echo ask_theme_icon('chevron-down', 'h-5 w-5 shrink-0 transition-transform duration-250 ' . ($is_open ? 'rotate-180 text-petrol' : 'text-ask-muted')); ?>
                        </button>
                        <div class="ask-accordion-panel" data-open="<?php echo $is_open ? 'true' : 'false'; ?>">
                            <div class="ask-accordion-inner">
                                <p class="pb-5 pr-8 text-sm leading-relaxed text-[#425A63]"><?php echo esc_html((string) $faq['answer']); ?></p>
                            </div>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </section>
</div>
<?php
get_footer();
