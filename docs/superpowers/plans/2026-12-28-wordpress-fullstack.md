# WordPress Fullstack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Website Amanah Selaras Karya berjalan penuh di WordPress dengan tampilan publik semirip mungkin dengan situs React sekarang, tanpa Node/Vercel di produksi.

**Architecture:** Tema klasik `amanah-selaras-karya` memakai markup dan kelas Tailwind yang sama dengan frontend React + CSS hasil build frontend yang sudah ada. Plugin `amanah-selaras-karya-core` diperluas untuk form inquiry server-side, meta box/kolom wp-admin, dan halaman Konten Situs. Data dibaca langsung dari CPT/opsi WordPress.

**Tech Stack:** WordPress (PHP 8.1+), CSS Tailwind hasil build frontend, vanilla JS, tanpa dependency build di server.

**Spec:** `docs/superpowers/specs/2026-12-28-wordpress-fullstack-design.md`

## Global Constraints

- Tampilan harus semirip mungkin dengan situs React: pakai kelas Tailwind dan struktur markup dari `frontend/app/routes/*.tsx` dan `frontend/app/components/*.tsx`; CSS dasar dari `frontend/build/client/assets/root-*.css`.
- Tidak ada fetch REST dari browser dan tidak ada Node di produksi; semua halaman dirender PHP WordPress.
- Escape semua output (`esc_html`, `esc_attr`, `esc_url`, `wp_kses_post`), sanitasi input, nonce + capability check di wp-admin.
- URL publik tetap: `/`, `/katalog`, `/properti/:slug`, `/artikel`, `/artikel/:slug`, `/faq` (redirect ke `/kontak#faq`), `/kontak`, `/titip-jual`, `/tentang-kami`, `/robots.txt`, `/sitemap.xml`.
- Nama fungsi PHP berprefix `ask_` atau `ask_theme_`; tidak mendefinisikan ulang fungsi yang sudah ada di plugin.
- File plugin di repo dan salinan LocalWP harus sinkron setelah perubahan.

## Review Focus

- Form inquiry gagal/kosong/dobel-submit: pesan error tampil di halaman asal, data valid tetap tersimpan, honeypot/rate limit bekerja.
- Properti tanpa harga/galeri saat filter/sortir: kartu tetap tampil dan tidak fatal.
- Halaman WordPress belum punya konten (page belum dibuat): aktivasi tema membuat halaman dengan slug benar dan template tetap jalan.
- Path aset `/images/...` dari opsi lama: harus diresolusi ke aset tema saat file tidak ada di uploads.
- Menu mobile & form di layar kecil: tombol tetap 44px dan tidak menutupi konten.

---

### Task 1: Fondasi tema + aset + helper

**Files:**
- Create: `wordpress/wp-content/themes/amanah-selaras-karya/style.css`, `functions.php`, `header.php`, `footer.php`, `template-parts/property-card.php`, `assets/css/site.css`, `assets/js/site.js`
- Copy: `frontend/public/images/` → `wordpress/wp-content/themes/amanah-selaras-karya/assets/images/`
- Source CSS: `frontend/build/client/assets/root-*.css`

**Interfaces:**
- Produces: `ask_theme_setting(string $key): string`, `ask_theme_content(string $key): string`, `ask_theme_image(string $path): string`, `ask_theme_whatsapp(string $number, string $message): string`, `ask_theme_rupiah(?int $amount): string`, `ask_theme_type_label(string $tipe): string`, `ask_theme_date(?string $iso): string`, `ask_theme_property_url(array $p): string`, `ask_theme_article_url(WP_Post $post): string`, `ask_theme_render_property_card(array $p, array $opts = []): void`.

- [ ] Buat `style.css` metadata tema dan `functions.php` (after_setup_theme: title-tag, post-thumbnails, menus; enqueue Google Fonts Manrope, `assets/css/site.css`, `assets/js/site.js`; helper di atas).
- [ ] Salin aset gambar dan CSS build frontend ke `assets/`; tambahkan aturan kecil di akhir CSS untuk kompatibilitas WP (`.screen-reader-text`, `body.admin-bar` sticky header).
- [ ] Port `site-header.tsx` dan `site-footer.tsx` ke `header.php`/`footer.php` dengan kelas yang sama; menu mobile memakai `<details>`/button + `site.js`; form newsletter memakai `admin-post.php` action `ask_inquiry` jenis `newsletter`.
- [ ] Buat `template-parts/property-card.php` hasil port `property-card.tsx` (galeri, badge, bookmark, harga, spesifikasi, CTA WhatsApp).
- [ ] Verifikasi: `php -l` file PHP tema; aktifkan tema di LocalWP dan cek beranda belum fatal.

### Task 2: Perluasan plugin (admin UI + form handler + helper query)

**Files:**
- Modify: `wordpress/wp-content/plugins/amanah-selaras-karya-core/amanah-selaras-karya-core.php` (require file baru)
- Create: `includes/public.php`, `includes/admin-ui.php`

**Interfaces:**
- Produces: `ask_public_query_properties(array $params): array{items: array, total: int, totalPages: int, page: int, facets: array}`, `ask_public_get_facets(): array`, `ask_public_inquiry_submit(array $data): array{ok: bool, message: string, status: int}`, `ask_public_form_notice(): array{type: string, message: string}|null`.
- Consumes: `ask_format_property`, `ask_format_article`, `ask_get_business_settings`, `ask_get_site_content`, `ask_sanitize_maps_embed_url`, `ask_client_ip`.

- [ ] `public.php`: query properti dengan filter/sortir sama seperti REST (termasuk sortir harga OR EXISTS/NOT EXISTS), facets dari transient `ask_property_facets_v1`, artikel query, `ask_public_inquiry_submit()` (validasi + honeypot + rate limit + simpan `ask_inquiry` + `wp_mail` best effort), hook `admin_post_nopriv_ask_inquiry`/`admin_post_ask_inquiry` dengan redirect ke `redirect_to` + `ask_form=ok|error` + `ask_code`; `ask_public_form_notice()` memetakan kode ke pesan.
- [ ] `admin-ui.php`: meta box FAQ kategori (`_ask_faq_category`), meta box artikel kategori + cover URL (`_ask_article_category`, `_ask_article_cover_url`), perluas meta box properti dengan `_ask_enable_kpr`, `_ask_brochure_url`, `_ask_image_urls`; kolom admin properti (harga, tujuan, lokasi, unggulan); meta box + kolom `ask_inquiry` (detail dari post_content, status lead `baru/dihubungi/terjadwal/selesai`, simpan status via save_post dengan nonce + capability `manage_options`); halaman `options-general.php?page=ask-site-content` untuk semua field `ask_get_site_content()`; tambah field logo & sosial di halaman Pengaturan Bisnis yang ada.
- [ ] Verifikasi: `php -l`; smoke PHP CLI untuk `ask_public_query_properties()` (filter, sortir harga tanpa harga, facets) dan `ask_public_inquiry_submit()` (valid, invalid, honeypot, rate limit).

### Task 3: Routing, halaman aktivasi, SEO, sitemap, robots

**Files:**
- Create: `wordpress/wp-content/themes/amanah-selaras-karya/inc/seo.php`, `inc/setup.php`
- Modify: `functions.php`

**Interfaces:**
- Consumes helper Task 1 & 2.
- Produces: halaman otomatis (`katalog`, `titip-jual`, `tentang-kami`, `kontak`, `faq`, `artikel`), rewrite `/artikel/%postname%/`, `/faq` redirect `/kontak#faq`, title/meta/canonical/OG/JSON-LD, `sitemap.xml` dan `robots.txt`.

- [ ] `inc/setup.php`: `after_switch_theme` membuat halaman dengan template mapping bila belum ada; flush rewrite; set `permalink_structure` ke `/artikel/%postname%/` bila kosong atau default.
- [ ] `inc/seo.php`: `wp_head` meta description/canonical/OG (home, katalog, properti, artikel, halaman lain) + JSON-LD properti/artikel/breadcrumb; filter `robots_txt` dan rewrite `sitemap.xml`/`robots.txt` ke template XML/teks; flush rules saat tema aktif.
- [ ] Verifikasi: di LocalWP cek `/faq` redirect, `/robots.txt`, `/sitemap.xml`, halaman-halaman terbuat.

### Task 4: Beranda (`front-page.php`)

**Files:**
- Create: `wordpress/wp-content/themes/amanah-selaras-karya/front-page.php`
- Port dari: `frontend/app/routes/home.tsx`, `components/sliding-tabs.tsx`, `components/stacked-approach-deck.tsx`

**Preserve:** hero, tab properti (semua/jual/sewa/komersial), kartu layanan, approach deck, cerita/testimoni, form survei, artikel terbaru, CTA.

- [ ] Port markup dengan kelas Tailwind yang sama; ambil data via `ask_public_query_properties()` dan `get_posts`.
- [ ] Tambah hook `data-*` untuk tab, story slider, service switch di `site.js`; form survei memakai form handler Task 2.
- [ ] Verifikasi: render beranda di LocalWP tanpa warning; bandingkan screenshot desktop/mobile dengan situs React.

### Task 5: Katalog + filter + tersimpan

**Files:**
- Create: `wordpress/wp-content/themes/amanah-selaras-karya/page-katalog.php`, `template-parts/property-filters.php`
- Port dari: `frontend/app/routes/katalog.tsx`

- [ ] Form GET filter (tujuan, tipe, lokasi, harga, LT/LB/KT, search, sort) dengan parameter sama; hasil via `ask_public_query_properties()`; pagination angka; bookmark `localStorage` via `site.js`.
- [ ] Pertahankan mode tersimpan (filter client-side dari kartu) dan empty/error state.
- [ ] Verifikasi: filter & sortir di LocalWP, halaman kosong, query aneh tetap aman.

### Task 6: Detail properti

**Files:**
- Create: `wordpress/wp-content/themes/amanah-selaras-karya/single-properti.php`
- Port dari: `frontend/app/routes/properti.$slug.tsx`

- [ ] Port galeri + lightbox, harga, spesifikasi, fasilitas, fasilitas sekitar, peta embed, legalitas, KPR/brosur, sticky CTA WhatsApp + form inquiry properti, properti terkait.
- [ ] `site.js`: galeri prev/next/thumbnail/lightbox, sticky mobile bar.
- [ ] Verifikasi: buka beberapa properti lokal (dengan/tanpa galeri, tanpa harga), cek console/error.

### Task 7: Titip jual, tentang kami, kontak + FAQ, artikel

**Files:**
- Create: `page-titip-jual.php`, `page-tentang-kami.php`, `page-kontak.php`, `page-artikel.php`, `single.php`
- Port dari: `routes/titip-jual.tsx`, `tentang-kami.tsx`, `kontak.tsx`, `artikel.tsx`, `artikel.$slug.tsx`, `components/ui-states.tsx`

- [ ] Port tiap halaman dengan kelas & komponen yang sama; form titip-jual/kontak memakai handler Task 2; FAQ accordion `<details>`; artikel list + kategori/search client-side ringan; single artikel dengan `sanitizeRichHtml` setara (wp_kses_post) + artikel terkait.
- [ ] Verifikasi: render tiap halaman di LocalWP tanpa warning; submit form valid/invalid dan cek entri di wp-admin.

### Task 8: JS interaksi + polish

**Files:**
- Modify: `assets/js/site.js`

- [ ] Implementasi: menu mobile open/close + animasi, header scrolled state, header underline active, tab beranda, slider testimoni, service tabs, approach deck, property card carousel + bookmark/pop, filter saved, FAQ accordion, lightbox galeri, focus states.
- [ ] Verifikasi: uji manual keyboard + mobile viewport di LocalWP.

### Task 9: Verifikasi akhir, sinkron LocalWP, dokumentasi, commit

**Files:**
- Modify: `README.md`
- LocalWP plugin/theme copies

- [ ] `php -l` semua file; smoke PHP CLI (query, form, sitemap); render semua halaman lewat `curl`/browser dan cek tidak ada PHP warning/fatal.
- [ ] Screenshot banding desktop+mobile beranda/katalog/detail/kontak; perbaiki selisih mencolok.
- [ ] Salin plugin + tema ke LocalWP, aktifkan tema, flush permalinks.
- [ ] Update README bagian "WordPress Fullstack" dan commit + push.
