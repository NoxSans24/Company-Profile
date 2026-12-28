# WordPress Fullstack untuk Amanah Selaras Karya — Design

Tanggal: 2026-12-28
Status: Menunggu persetujuan
Ukuran: Proyek (tema WordPress baru + perluasan plugin yang sudah ada)

## Intent

Klien ingin WordPress menjadi fullstack: satu instalasi WordPress untuk website publik, konten, form, dan admin. Situs publik yang sekarang berjalan di React Router SSR + Vercel dipensiunkan setelah tema WordPress siap dan tampilannya setara situs sekarang. Admin React (`/admin/*`) diganti wp-admin.

## Goals

- Tema klasik WordPress `amanah-selaras-karya` menggantikan seluruh halaman publik dengan tampilan dan konten yang sama dengan situs React saat ini: beranda, katalog + filter, detail properti, titip jual, tentang kami, kontak, FAQ, artikel + detail, robots.txt, sitemap.xml, 404.
- Semua data dibaca langsung dari WordPress (CPT `properti`, `ask_faq`, `ask_inquiry`, post artikel, opsi `ask_business_settings` dan `ask_site_content`); tidak ada fetch ke REST dari browser dan tidak ada server Node di produksi.
- Form inquiry (kontak, titip jual, pertanyaan properti) diproses di server WordPress dengan nonce, honeypot, rate limit, validasi panjang yang sama, dan tersimpan sebagai `ask_inquiry`.
- wp-admin menggantikan admin React: properti (meta box yang sudah ada), artikel (editor bawaan WP), FAQ, permintaan masuk (kolom + meta box detail + status), pengaturan bisnis, dan konten situs (hero, tentang, testimonial, footer, sosial).
- URL publik dipertahankan (`/`, `/katalog`, `/properti/:slug`, `/artikel`, `/artikel/:slug`, `/faq`, `/kontak`, `/titip-jual`, `/tentang-kami`, `/robots.txt`, `/sitemap.xml`) agar SEO dan tautan lama tidak rusak.
- SEO setara: title/description per halaman, canonical, Open Graph, JSON-LD properti/artikel/breadcrumb, sitemap dan robots.
- Paket siap pasang di hosting WordPress/PHP standar: tema (termasuk aset gambar statis dan CSS terkompilasi) serta plugin hasil perluasan.

## Non-Goals

- Tidak membangun page builder, block theme/FSE, atau multi-bahasa.
- Tidak mempertahankan React admin, Bearer token admin, activity log React, atau mode pratinjau UI.
- Tidak menghapus folder `frontend/` atau deployment Vercel sebelum klien menyetujui cutover; frontend dibiarkan sebagai referensi visual.
- Tidak memindahkan data demo snapshot ke database WordPress secara otomatis; data yang sudah ada di WordPress lokal menjadi sumber.
- Tidak menambah fitur baru di luar yang sudah ada di situs React (misalnya portal agen, pembayaran, chat).

## Constraints

- Hosting target adalah WordPress/PHP standar; tidak boleh bergantung pada Node, build step di server, atau Vercel.
- Plugin `amanah-selaras-karya-core` tetap menjadi sumber skema data; REST API yang ada tidak boleh rusak selama masa transisi (dapat dimatikan/dipersempit setelah cutover).
- Keamanan tetap mengikuti hardening audit terakhir: escape output, sanitasi input, capability check, nonce, rate limit memakai `ask_client_ip()`.
- Tampilan publik harus **semirip mungkin** dengan situs React sekarang (layout, warna, font Manrope, logo, komponen kartu/filter/animasi ringan): port markup JSX dan kelas Tailwind apa adanya, pakai CSS hasil build frontend yang sudah ada (`frontend/build/client/assets/root-*.css`), lalu tambahkan CSS hanya untuk bagian yang tidak ada di React. Aset gambar diambil dari `frontend/public/images/`.
- Tidak menambah dependency composer/npm di produksi; CSS tema dikompilasi saat pengembangan dan hasilnya di-commit.

## Approaches

1. **Tema klasik ringan + perluasan plugin yang ada (dipilih)** — template PHP biasa, CSS hasil kompilasi Tailwind yang sekarang, JS vanilla untuk menu/filter/lightbox/bookmark, dan plugin yang sudah ada diperluas untuk form inquiry, meta box permintaan, dan halaman konten situs. Paling kecil, cepat, dan hosting shared PHP standar.
2. **Elementor/page builder** — cepat secara visual, tetapi menambah lisensi, bobot, dan mengunci halaman ke builder; filter properti kustom tetap harus ditulis manual. Ditolak.
3. **Block theme/FSE** — modern, tetapi seluruh template, query loop, dan filter harus ditulis ulang sebagai blok; effort terbesar tanpa manfaat langsung. Ditolak.

## Arsitektur

### Tema `wordpress/wp-content/themes/amanah-selaras-karya/`

- `style.css` (metadata tema), `functions.php` (setup, enqueue, helper, ukuran gambar, rewrite artikel `/artikel/%postname%/`, sitemap/robots, redirect wp-sitemap bila perlu).
- `header.php`, `footer.php`, komponen `template-parts/` (kartu properti, CTA WhatsApp, floating actions, testimonial).
- Template: `front-page.php`, `archive-properti.php` atau `page-katalog.php` (katalog memakai query params `tujuan`, `tipe`, `lokasi`, `min_harga`, `max_harga`, `min_lt`, `min_lb`, `min_kt`, `search`, `sort`, `page`), `single-properti.php`, `page-titip-jual.php`, `page-tentang-kami.php`, `page-kontak.php`, `page-faq.php`, `home.php`/`archive.php` + `single.php` untuk artikel (atau gunakan `page-artikel.php` + custom rewrite), `404.php`.
- Aset: `assets/css/site.css` (dikompilasi dari `frontend/app/app.css` + tambahan kecil untuk login/admin), `assets/js/site.js` (menu mobile, filter form auto-submit opsional, galeri/lightbox, bookmark `localStorage`, counter animasi, accordion FAQ), `assets/images/` (salin dari `frontend/public/images/`).
- Helper data: query properti dengan filter dan sortir harga yang sama dengan `rest-api.php` (EXISTS/NOT EXISTS), format harga/tanggal/WhatsApp di PHP.
- Form inquiry: handler `admin_post_nopriv_ask_inquiry` / `admin_post_ask_inquiry` (title, redirect URL, pesan status), validasi field dengan batas yang sama, honeypot, rate limit via transient memakai `ask_client_ip()`, simpan `ask_inquiry` dengan meta yang sama dengan endpoint REST saat ini.
- `sitemap.xml` dan `robots.txt` dilayani lewat rewrite/template WordPress, memuat semua properti dan artikel yang publish (tanpa batas 48).
- SEO: `wp_head` meta title/description/canonical/OG per halaman + JSON-LD.

### Perluasan plugin `amanah-selaras-karya-core`

- `includes/admin-ui.php` (baru, di-require dari file utama): 
  - kolom admin properti (harga, tujuan, tipe, lokasi, unggulan) dan filter admin ringan;
  - meta box + kolom untuk `ask_inquiry` (nama, WhatsApp, jenis, properti terkait, catatan, status lead `baru/dihubungi/selesai`, tanggal) dan aksi ubah status;
  - menu "Konten Situs" (di bawah Pengaturan ASK) berisi field yang sama dengan `ask_site_content` (hero, CTA, gambar hero, tentang, testimonial, footer, sosial) — memakai `ask_get_site_content()`/sanitasi yang sudah ada;
  - melengkapi halaman Pengaturan Bisnis dengan field logo & sosial yang sudah ada di `ask_get_business_settings()`.
- Form handler inquiry dan helper format/query publik dapat berada di plugin (`includes/public.php` atau `includes/theme-support.php`) agar tema hanya presentasi.
- REST API publik tetap ada selama transisi; admin REST React tetap ada tetapi tidak dipakai tema. Setelah cutover, admin REST dapat dinonaktifkan di tahap terpisah (bukan bagian proyek ini).

### Alur data & cutover

1. Tema diaktifkan dan halaman-halaman dasar dibuat otomatis saat aktivasi tema (`after_switch_theme`): Katalog, Titip Jual, Tentang Kami, Kontak, FAQ, Artikel, Kebijakan Privasi (bila perlu), dengan slug yang sama.
2. Konten yang saat ini hidup di opsi WordPress (`ask_site_content`, `ask_business_settings`), CPT, dan post dipakai langsung; tidak ada migrasi data dari snapshot.
3. Setelah tema lolos verifikasi lokal, paket tema+plugin di-zip/di-commit; klien memasang di hosting WordPress dan mengarahkan domain. Vercel/React dipensiunkan terpisah.

## Verifikasi

- `php -l` untuk semua file plugin dan tema; smoke test PHP CLI untuk form inquiry, rate limit, query filter/sortir, sitemap, dan aktivasi tema.
- Render semua halaman tema di LocalWP (`http://localhost:10011`) dan cek manual/otomatis: tidak ada fatal error/PHP notice, tautan internal benar, form tersimpan, pencarian & filter menghasilkan data benar.
- Bandingkan tampilan dengan situs React (screenshot beranda, katalog, detail properti, artikel, kontak) pada desktop dan mobile.
- Cek wp-admin: edit properti, FAQ, artikel, permintaan masuk, pengaturan, konten situs; peran editor tidak bisa mengakses pengaturan/pengguna.
- Tidak menjalankan `npm test` frontend kecuali jika file bersama berubah; CI PHP tetap menjalankan `php -l`.

## Keputusan yang Diambil Builder

- CSS tema memakai hasil kompilasi Tailwind dari frontend yang di-commit; tidak ada build Node di server.
- Halaman publik memakai template PHP dengan query langsung; katalog tetap memakai URL query params seperti sekarang.
- Field konten situs dan pengaturan bisnis tetap disimpan di opsi WordPress yang sudah ada agar data lokal tidak perlu migrasi.
- Email notifikasi inquiry memakai `wp_mail()` ke email resmi bila diisi (best effort; kegagalan email tidak membatalkan penyimpanan).

## Risiko & Catatan

- Tampilan "sama" bergantung pada pemindahan CSS dan komponen React ke PHP; animasi kompleks (deck, parallax, motion) disederhanakan selama tampilan akhir tetap setara.
- Hosting WordPress klien belum ditentukan; pengujian akhir di hosting tersebut tetap diperlukan (permalinks, upload media, `wp_mail`).
- URL admin lama `/admin/*` tidak dipertahankan; pengguna diarahkan ke `/wp-admin/`.
