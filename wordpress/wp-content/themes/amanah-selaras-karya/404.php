<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();
?>
<div class="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
    <p class="font-editorial text-2xl text-petrol">Amanah Selaras Karya</p>
    <h1 class="mt-2 font-display text-3xl font-semibold text-ask-ink">Halaman Tidak Ditemukan</h1>
    <p class="mt-3 text-sm text-ask-muted">Halaman yang Anda cari tidak tersedia atau telah dipindahkan.</p>
    <div class="mt-6 flex flex-wrap justify-center gap-3">
        <a href="<?php echo esc_url(home_url('/')); ?>" class="inline-flex min-h-11 items-center rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press">Kembali ke Beranda</a>
        <a href="<?php echo esc_url(home_url('/katalog/')); ?>" class="inline-flex min-h-11 items-center rounded-full border border-ask-border bg-surface px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press">Lihat Katalog</a>
    </div>
</div>
<?php
get_footer();
