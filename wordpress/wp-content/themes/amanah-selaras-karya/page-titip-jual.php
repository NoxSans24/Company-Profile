<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();
$privacy = ask_theme_setting('privacy_notice');
$wa = ask_theme_setting('whatsapp_number');
$wa_fallback = $wa !== '' ? ask_theme_whatsapp($wa, 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan titip jual / sewa properti.') : '';
$notice = function_exists('ask_public_form_notice') ? ask_public_form_notice() : null;
if ($notice && isset($_GET['ask_code']) && sanitize_key((string) $_GET['ask_code']) === 'newsletter_ok') {
    $notice = null;
}
$benefits = [
    ['icon' => 'building-2', 'title' => 'Verifikasi & Penyajian Rapi', 'desc' => 'Tim meninjau spesifikasi, harga penawaran, dan kelengkapan dokumen agar informasi ke calon pembeli tetap akurat.'],
    ['icon' => 'file-text', 'title' => 'Seleksi Calon Pembeli Serius', 'desc' => 'Kami membantu menyaring pertanyaan masuk, mendampingi survei lokasi, dan memfasilitasi negosiasi langsung bersama Anda.'],
    ['icon' => 'shield-check', 'title' => 'Pemasaran Transparan', 'desc' => 'Ketentuan kerja sama dan komisi broker disepakati di awal secara terbuka tanpa biaya tersembunyi.'],
];
?>
<div class="overflow-x-clip bg-canvas">
    <section class="pb-6 pt-8 sm:pt-12">
        <div class="mx-auto mb-4 max-w-3xl px-4 text-center sm:px-6">
            <h1 class="text-balance leading-[1.06] text-ask-ink">
                <span class="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[62px]">Layanan Pemilik Aset</span>
                <span class="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">Titip Jual atau Sewa Properti Anda</span>
            </h1>
            <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted sm:text-[15px]">Daftarkan rumah, apartemen, ruko, atau tanah kavling Anda untuk kami pasarkan secara profesional dan transparan kepada calon pembeli maupun penyewa.</p>
        </div>

        <div class="relative w-full">
            <div class="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 sm:h-28" style="background: linear-gradient(to bottom, #FFF7F5 0%, rgba(255,247,245,0.72) 30%, rgba(255,247,245,0) 100%);" aria-hidden="true"></div>
            <svg viewBox="0 0 1440 80" preserveAspectRatio="none" class="pointer-events-none absolute -top-px left-0 z-10 h-12 w-full sm:h-16" aria-hidden="true">
                <path d="M0,0 L1440,0 L1440,22 C1120,76 820,44 720,48 C520,56 260,82 0,24 Z" fill="#FFF7F5"></path>
            </svg>
            <div class="relative h-60 w-full overflow-hidden sm:h-72">
                <img src="<?php echo esc_url(ask_theme_image('/images/ask-ruko.jpg')); ?>" alt="Layanan titip jual dan pemasaran aset properti PT Amanah Selaras Karya" width="1440" height="600" fetchpriority="high" class="h-full w-full object-cover object-center">
                <div class="absolute inset-0 bg-gradient-to-b from-petrol-dark/40 via-ask-ink/35 to-ask-ink/65" aria-hidden="true"></div>
            </div>
            <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24" style="background: linear-gradient(to top, #FFF7F5 0%, rgba(255,247,245,0.5) 45%, rgba(255,247,245,0) 100%);" aria-hidden="true"></div>
        </div>
    </section>

    <section class="relative z-20 mx-auto -mt-32 max-w-7xl px-4 pb-16 sm:-mt-36 sm:px-6 lg:px-8 lg:pb-24">
        <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <div class="space-y-6 lg:col-span-5">
                <div class="space-y-7 overflow-hidden rounded-[28px] bg-petrol-dark p-6 text-white shadow-2xl shadow-ask-ink/12 sm:p-8">
                    <div>
                        <p class="font-editorial text-2xl text-seafoam sm:text-3xl">Pendekatan Amanah</p>
                        <h2 class="mt-0.5 font-display text-xl font-bold leading-snug sm:text-2xl">Mengapa Menitipkan Aset Bersama Kami</h2>
                    </div>
                    <div class="space-y-5">
                        <?php foreach ($benefits as $b) : ?>
                            <div class="flex items-start gap-3.5">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                                    <?php echo ask_theme_icon($b['icon'], 'h-5 w-5', 1.8); ?>
                                </span>
                                <div>
                                    <h3 class="font-display text-sm font-bold text-white"><?php echo esc_html($b['title']); ?></h3>
                                    <p class="mt-1 text-xs leading-relaxed text-white/80"><?php echo esc_html($b['desc']); ?></p>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                    <div class="grid grid-cols-3 gap-3 border-t border-white/15 pt-6 text-center">
                        <div class="rounded-2xl border border-white/15 bg-white/10 px-2 py-3">
                            <p class="font-display text-base font-bold">Terbuka</p>
                            <p class="mt-0.5 text-[11px] text-white/80">Skema Komisi</p>
                        </div>
                        <div class="rounded-2xl border border-white/15 bg-white/10 px-2 py-3">
                            <p class="font-display text-base font-bold">Langsung</p>
                            <p class="mt-0.5 text-[11px] text-white/80">Negosiasi</p>
                        </div>
                        <div class="rounded-2xl border border-white/15 bg-white/10 px-2 py-3">
                            <?php echo ask_theme_icon('file-text', 'mx-auto h-4 w-4 text-seafoam'); ?>
                            <p class="mt-1 text-[11px] text-white/80">Cek Legalitas</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-7">
                <?php if ($notice && $notice['type'] === 'success') : ?>
                    <div role="status" class="space-y-6 rounded-[28px] border border-[#CFE4E2] bg-surface p-7 shadow-2xl shadow-ask-ink/8 sm:p-10 ask-page-enter">
                        <div class="flex items-start gap-4">
                            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-seafoam-soft text-petrol"><?php echo ask_theme_icon('check-circle', 'h-6 w-6'); ?></span>
                            <div>
                                <p class="text-xs font-semibold text-petrol">Pengajuan Tersimpan</p>
                                <h2 class="mt-1 font-display text-2xl font-bold leading-tight text-ask-ink sm:text-3xl">Permintaan Titip Properti Berhasil Dikirim</h2>
                                <p class="mt-2 text-sm leading-relaxed text-ask-muted"><?php echo esc_html($notice['message']); ?></p>
                            </div>
                        </div>
                        <div class="flex flex-col gap-3 sm:flex-row">
                            <?php if ($wa_fallback !== '') : ?>
                                <a href="<?php echo esc_url($wa_fallback); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press">
                                    <?php echo ask_theme_icon('message-circle', 'h-4 w-4'); ?>
                                    <span>Lanjut ke WhatsApp</span>
                                </a>
                            <?php endif; ?>
                            <a href="<?php echo esc_url(home_url('/titip-jual/')); ?>" class="inline-flex min-h-12 items-center justify-center rounded-full bg-seafoam-soft px-6 text-xs font-semibold text-petrol-dark hover:bg-seafoam-light ask-press">Daftarkan Properti Lain</a>
                        </div>
                    </div>
                <?php else : ?>
                    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" class="space-y-6 rounded-[28px] border border-[#EAE2DE] bg-surface p-6 shadow-2xl shadow-ask-ink/8 sm:p-9" data-ask-titip-form>
                        <input type="hidden" name="action" value="ask_inquiry">
                        <input type="hidden" name="jenis" value="titip_jual">
                        <input type="hidden" name="tujuan" value="jual" data-ask-titip-tujuan>
                        <input type="hidden" name="redirect_to" value="<?php echo esc_url(home_url('/titip-jual/')); ?>">
                        <?php wp_nonce_field('ask_inquiry_form', 'ask_inquiry_nonce'); ?>
                        <span aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;">
                            <label for="tj-website">Website</label>
                            <input type="text" id="tj-website" name="website" value="" tabindex="-1" autocomplete="off">
                        </span>

                        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EAE7] pb-5">
                            <div>
                                <p class="font-editorial text-2xl leading-none text-petrol">Formulir Resmi</p>
                                <h2 class="mt-1 font-display text-2xl font-bold text-ask-ink">Data Properti Anda</h2>
                            </div>
                            <?php
                            ask_theme_sliding_tabs(
                                [
                                    ['id' => 'jual', 'label' => 'Titip Jual'],
                                    ['id' => 'sewa', 'label' => 'Titip Sewa'],
                                ],
                                'jual',
                                ['ariaLabel' => 'Pilih status titip jual atau sewa', 'size' => 'sm', 'attr' => 'data-ask-titip-tab']
                            );
                            ?>
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label for="tj-nama" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nama Lengkap Pemilik *</label>
                                <input id="tj-nama" name="nama" type="text" required minlength="2" maxlength="120" placeholder="Masukkan nama lengkap" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                            </div>
                            <div>
                                <label for="tj-wa" class="mb-1.5 block text-xs font-semibold text-ask-ink">Nomor WhatsApp Aktif *</label>
                                <input id="tj-wa" name="whatsapp" type="tel" required placeholder="0812xxxxxxxx" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm tabular-nums text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                            </div>
                            <div>
                                <label for="tj-tipe" class="mb-1.5 block text-xs font-semibold text-ask-ink">Tipe Properti *</label>
                                <select id="tj-tipe" name="tipe" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol">
                                    <option value="rumah_secondary">Rumah Secondary</option>
                                    <option value="rumah_primary">Rumah Primary</option>
                                    <option value="tanah_kavling">Tanah Kavling</option>
                                    <option value="ruko">Ruko</option>
                                    <option value="apartemen">Apartemen</option>
                                    <option value="komersial">Properti Komersial</option>
                                </select>
                            </div>
                            <div>
                                <label for="tj-lokasi" class="mb-1.5 block text-xs font-semibold text-ask-ink">Lokasi Properti *</label>
                                <input id="tj-lokasi" name="lokasi" type="text" required placeholder="Kota, kecamatan, atau kawasan" class="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol">
                            </div>
                            <div class="sm:col-span-2">
                                <label for="tj-catatan" class="mb-1.5 block text-xs font-semibold text-ask-ink">Spesifikasi, Harga Harapan &amp; Kondisi (Opsional)</label>
                                <textarea id="tj-catatan" name="catatan" rows="4" maxlength="2000" placeholder="Tuliskan luas tanah/bangunan, legalitas (SHM/HGB), perkiraan harga penawaran, dan keunggulan properti..." class="w-full resize-y rounded-[20px] border border-[#E6DDD9] bg-canvas px-4 py-3.5 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"></textarea>
                            </div>
                        </div>

                        <label class="flex items-start gap-2.5 text-xs leading-relaxed text-ask-muted">
                            <input type="checkbox" name="persetujuan" value="1" required class="mt-0.5 h-4 w-4 shrink-0 accent-petrol">
                            <span><?php echo esc_html($privacy); ?></span>
                        </label>

                        <?php if ($notice && $notice['type'] === 'error') : ?>
                            <div role="alert" class="space-y-2 rounded-2xl border border-crimson/30 bg-[#FFF0EF] p-4 text-xs text-crimson">
                                <p><?php echo esc_html($notice['message']); ?></p>
                                <?php if ($wa_fallback !== '') : ?>
                                    <a href="<?php echo esc_url($wa_fallback); ?>" target="_blank" rel="noopener noreferrer" class="inline-block font-semibold text-petrol-dark underline">Atau kirim langsung melalui WhatsApp</a>
                                <?php endif; ?>
                            </div>
                        <?php endif; ?>

                        <button type="submit" class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press">
                            <span data-ask-titip-submit>Ajukan Titip Jual Properti</span>
                            <?php echo ask_theme_icon('arrow-right', 'h-4 w-4'); ?>
                        </button>
                    </form>
                <?php endif; ?>
            </div>
        </div>
    </section>
</div>
<?php
get_footer();
