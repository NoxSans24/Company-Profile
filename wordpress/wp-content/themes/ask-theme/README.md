# Amanah Selaras Karya — WordPress Hybrid Theme (`ask-theme`)

Tema WordPress custom dengan pendekatan **Hybrid: Custom Theme WP + Embed hasil build React**.

## Cara Kerja

1. **PHP WordPress (`header.php`, `index.php`, `footer.php`, `functions.php`)**:
   - Menyediakan HTML5 document, SEO `<title>`, `<meta name="description">`, Open Graph, dan canonical URL per rute.
   - Menyuntikkan `window.__ASK_WP_CONFIG__` berisi `restUrl` (`/wp-json/ask/v1`), `basePath`, dan `settings` langsung dari plugin `amanah-selaras-karya-core`.
   - Merender initial HTML shell berbasis PHP di dalam `#root` (untuk SEO & initial paint cepat).
   - Menangani routing SPA (`/katalog`, `/properti/:slug`, `/titip-jual`, `/tentang-kami`, `/kontak`, `/faq`, `/artikel/:slug`, `/admin/*`) agar mengembalikan HTTP `200` dan memuat React SPA.
   - Menyajikan aset statis `/images/*` dari `build/images/*`.

2. **React SPA Build (`frontend/app/entry.wp.tsx` + `frontend/vite.wp.config.ts`)**:
   - Di-build menggunakan Vite ke `wordpress/wp-content/themes/ask-theme/build/`.
   - Otomatis me-mount seluruh aplikasi React (tampilan, animasi, filter katalog, kalkulator KPR, form survei/titip jual, dan admin dashboard) yang identik dengan aplikasi React aslinya.

## Build Ulang React ke Tema WordPress

Dari folder `frontend/`:

```bash
npm run build:wp
```

Perintah tersebut akan membangun ulang bundle React dan aset gambar ke `wordpress/wp-content/themes/ask-theme/build/`.
