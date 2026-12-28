<?php
if (!defined('ABSPATH')) {
    exit;
}
$ask_wa_number = ask_theme_setting('whatsapp_number');
$ask_wa_default_msg = ask_theme_setting('whatsapp_default_message');
$ask_wa_url = $ask_wa_number !== ''
    ? ask_theme_whatsapp($ask_wa_number, $ask_wa_default_msg !== '' ? $ask_wa_default_msg : 'Halo Amanah Selaras Karya, saya ingin menanyakan layanan jual, beli, atau sewa properti.')
    : '';
$ask_email = ask_theme_setting('email');
$ask_address = ask_theme_setting('address');
$ask_office_hours = ask_theme_setting('office_hours');
$ask_address_line = implode(' · ', array_filter([trim($ask_address), trim($ask_office_hours)], fn($v) => $v !== ''));
$ask_footer_desc = ask_theme_content('footerDescription');
$ask_copyright = ask_theme_content('copyrightText');
$ask_current_url = home_url(wp_unslash($_SERVER['REQUEST_URI'] ?? '/'));
$ask_newsletter_redirect = remove_query_arg(['ask_form', 'ask_code'], $ask_current_url) . '#kabar-properti';
$ask_newsletter_code = isset($_GET['ask_code']) ? sanitize_key((string) $_GET['ask_code']) : '';
$ask_newsletter_notice = (function_exists('ask_public_form_notice') && in_array($ask_newsletter_code, ['newsletter_ok', 'email'], true))
    ? ask_public_form_notice()
    : null;
$ask_logo_white = ask_theme_image('/images/logo-ask-white.png');
?>
</div></main>
<footer class="bg-[#FFF7F5] px-3 pb-6 pt-6 sm:px-6 lg:px-8">
    <div class="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#18292F] px-6 pb-6 pt-10 text-white shadow-xl shadow-[#18292F]/12 sm:px-10 lg:px-12">
        <div class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#8CC7C3]/14 blur-3xl" aria-hidden="true"></div>

        <div class="relative z-10 grid grid-cols-1 gap-8 border-b border-white/10 pb-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            <div class="space-y-4 lg:col-span-4">
                <a href="<?php echo esc_url(home_url('/')); ?>" class="inline-flex items-center ask-press" aria-label="Beranda PT Amanah Selaras Karya">
                    <img src="<?php echo esc_url($ask_logo_white); ?>" alt="Logo PT Amanah Selaras Karya" width="152" height="50" class="h-11 w-auto select-none object-contain" referrerpolicy="no-referrer">
                </a>

                <p class="max-w-xs text-xs leading-relaxed text-white/75 sm:text-[13px]">
                    <?php echo esc_html($ask_footer_desc !== '' ? $ask_footer_desc : 'Mitra jual, beli, sewa, dan perantara properti dengan pendampingan legalitas SHM, AJB, balik nama, hingga KPR.'); ?>
                </p>

                <div class="flex flex-wrap items-center gap-2 pt-0.5">
                    <?php if ($ask_wa_url !== '') : ?>
                        <a href="<?php echo esc_url($ask_wa_url); ?>" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium tabular-nums text-white/90 transition-colors hover:bg-[#DB1B1A] ask-press">
                            <?php echo ask_theme_icon('message-circle', 'h-3.5 w-3.5 text-[#8CC7C3]'); ?>
                            <span>+<?php echo esc_html($ask_wa_number); ?></span>
                        </a>
                    <?php endif; ?>
                    <?php if ($ask_email !== '') : ?>
                        <a href="mailto:<?php echo esc_attr($ask_email); ?>" class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/20 ask-press">
                            <?php echo ask_theme_icon('mail', 'h-3.5 w-3.5 text-[#8CC7C3]'); ?>
                            <span class="max-w-[190px] truncate"><?php echo esc_html($ask_email); ?></span>
                        </a>
                    <?php endif; ?>
                </div>
            </div>

            <nav aria-label="Jelajahi" class="hidden space-y-3 md:block lg:col-span-2">
                <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8CC7C3]">Jelajahi</h2>
                <ul class="space-y-2 text-[13px] text-white/80">
                    <li><a href="<?php echo esc_url(home_url('/')); ?>" class="transition-colors hover:text-white ask-press">Beranda</a></li>
                    <li><a href="<?php echo esc_url(home_url('/katalog/')); ?>" class="transition-colors hover:text-white ask-press">Katalog Properti</a></li>
                    <li><a href="<?php echo esc_url(home_url('/titip-jual/')); ?>" class="transition-colors hover:text-white ask-press">Titip Jual / Sewa</a></li>
                </ul>
            </nav>

            <nav aria-label="Informasi" class="hidden space-y-3 md:block lg:col-span-2">
                <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8CC7C3]">Informasi</h2>
                <ul class="space-y-2 text-[13px] text-white/80">
                    <li><a href="<?php echo esc_url(home_url('/tentang-kami/')); ?>" class="transition-colors hover:text-white ask-press">Tentang Kami</a></li>
                    <li><a href="<?php echo esc_url(home_url('/artikel/')); ?>" class="transition-colors hover:text-white ask-press">Artikel &amp; Tips</a></li>
                    <li><a href="<?php echo esc_url(home_url('/kontak/#faq')); ?>" class="transition-colors hover:text-white ask-press">FAQ</a></li>
                    <li><a href="<?php echo esc_url(home_url('/kontak/')); ?>" class="transition-colors hover:text-white ask-press">Kontak</a></li>
                </ul>
            </nav>

            <div id="kabar-properti" class="space-y-3 lg:col-span-4">
                <div>
                    <p class="font-editorial text-2xl leading-none text-[#8CC7C3]">Kabar Properti</p>
                    <p class="mt-1 text-xs text-white/70">Terima update listing terkurasi &amp; info KPR via email.</p>
                </div>

                <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" class="relative flex items-center">
                    <input type="hidden" name="action" value="ask_inquiry">
                    <input type="hidden" name="jenis" value="newsletter">
                    <input type="hidden" name="redirect_to" value="<?php echo esc_url($ask_newsletter_redirect); ?>">
                    <?php wp_nonce_field('ask_inquiry_form', 'ask_inquiry_nonce'); ?>
                    <span aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;">
                        <label for="ask-footer-website">Website</label>
                        <input type="text" id="ask-footer-website" name="website" value="" tabindex="-1" autocomplete="off">
                    </span>
                    <input
                        type="email"
                        name="email"
                        required
                        placeholder="Alamat email Anda..."
                        aria-label="Alamat email untuk info listing terbaru"
                        class="h-11 w-full rounded-full border border-white/15 bg-white/10 pl-4 pr-12 text-xs text-white placeholder:text-white/55 focus:border-[#8CC7C3] disabled:opacity-60"
                    >
                    <button type="submit" aria-label="Daftar info listing" class="absolute right-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#18292F] transition-colors hover:bg-[#DB1B1A] hover:text-white disabled:opacity-60 ask-press">
                        <?php echo ask_theme_icon('arrow-right', 'h-3.5 w-3.5'); ?>
                    </button>
                </form>

                <?php if ($ask_newsletter_notice) : ?>
                    <p role="<?php echo $ask_newsletter_notice['type'] === 'success' ? 'status' : 'alert'; ?>" class="text-xs <?php echo $ask_newsletter_notice['type'] === 'success' ? 'text-[#8CC7C3]' : 'text-[#FCA5A5]'; ?>">
                        <?php echo esc_html($ask_newsletter_notice['message']); ?>
                    </p>
                <?php endif; ?>

                <?php if ($ask_address_line !== '') : ?>
                    <p class="inline-flex items-start gap-1.5 text-[11px] leading-snug text-white/65">
                        <?php echo ask_theme_icon('map-pin', 'mt-0.5 h-3 w-3 shrink-0 text-[#8CC7C3]/85'); ?>
                        <span><?php echo esc_html($ask_address_line); ?></span>
                    </p>
                <?php endif; ?>
            </div>
        </div>

        <div class="relative z-10 pt-5 text-[11px] text-white/65">
            <p class="text-center sm:text-left">
                <?php echo esc_html($ask_copyright !== '' ? $ask_copyright : '© ' . gmdate('Y') . ' PT Amanah Selaras Karya. Seluruh hak cipta dilindungi.'); ?>
            </p>
        </div>
    </div>
</footer>

<?php get_template_part('template-parts/floating-actions'); ?>
<?php wp_footer(); ?>
</body>
</html>
