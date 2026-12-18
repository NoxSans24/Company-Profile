# Panduan Deployment Produksi — Amanah Selaras Karya

Dokumen ini menjelaskan langkah deployment produksi untuk arsitektur **Headless CMS** Amanah Selaras Karya:
1. **Backend / CMS:** WordPress (PHP >= 8.1, MySQL/MariaDB, HTTPS) dengan plugin `amanah-selaras-karya-core`.
2. **Frontend SSR:** React Router v7 Framework Mode (`frontend/`) yang membutuhkan runtime **Node.js >= 20/22** (tidak dapat berjalan hanya di shared hosting WordPress biasa).

---

## 1. Persiapan Domain & Environment Variables

Contoh pemisahan domain yang direkomendasikan:
- **Frontend Publik & Admin React:** `https://amanahselaraskarya.id`
- **WordPress Headless CMS:** `https://cms.amanahselaraskarya.id`

Environment variables wajib di server **Frontend**:

| Variable | Contoh Nilai Produksi | Keterangan |
|---|---|---|
| `NODE_ENV` | `production` | Wajib agar React 19 + React Router SSR berjalan dalam mode produksi |
| `WP_API_URL` | `https://cms.amanahselaraskarya.id` | Digunakan oleh SSR loader di server |
| `VITE_WP_API_URL` | `https://cms.amanahselaraskarya.id` | Digunakan oleh client browser (Admin Dashboard & form publik) — **wajib tersedia saat build** |
| `PORT` | `3000` | Port server Node.js (opsional, default `3000`) |

---

## 2. Deployment Backend WordPress CMS

1. Siapkan instalasi WordPress produksi ber-HTTPS (misalnya di `https://cms.amanahselaraskarya.id`).
2. Unggah folder plugin `wordpress/wp-content/plugins/amanah-selaras-karya-core/` ke `/wp-content/plugins/` pada server WordPress produksi (atau kompres menjadi `.zip` lalu unggah via *Plugins > Add New > Upload Plugin*).
3. Aktifkan plugin **Amanah Selaras Karya Core (Headless CMS)**.
4. Buka **Settings > Permalinks**, pilih **Post name**, lalu klik **Save Changes** agar rute `/wp-json/ask/v1/*` aktif.
5. Konfigurasikan **CORS Origin Frontend** melalui salah satu cara:
   - Via WP Admin: **Settings > Amanah Selaras Karya** -> isi **URL Origin Frontend React (CORS)** dengan `https://amanahselaraskarya.id` (tanpa trailing slash).
   - Atau di `wp-config.php`:
     ```php
     define('ASK_FRONTEND_ORIGIN', 'https://amanahselaraskarya.id');
     ```
6. Uji endpoint publik:
   ```bash
   curl -i https://cms.amanahselaraskarya.id/wp-json/ask/v1/settings
   ```
   Pastikan mengembalikan `HTTP 200` dengan JSON pengaturan bisnis.

---

## 3. Deployment Frontend React Router v7 SSR

### Opsi A — Deploy ke Vercel / Railway / Render (Paling Cepat)
1. Hubungkan repository GitHub `https://github.com/NoxSans24/Company-Profile`.
2. Atur **Root Directory** ke `frontend`.
3. Set Environment Variables (`NODE_ENV=production`, `WP_API_URL`, `VITE_WP_API_URL`).
4. Build Command: `npm run build` | Start Command: `npm run start`.

### Opsi B — Deploy via Docker (VPS Linux / Coolify / Dokploy)
Build image dari folder `frontend/`:
```bash
cd frontend
docker build --build-arg VITE_WP_API_URL=https://cms.amanahselaraskarya.id -t ask-frontend:latest .
docker run -d --name ask-frontend \
  --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  -e NODE_ENV=production \
  -e WP_API_URL=https://cms.amanahselaraskarya.id \
  -e VITE_WP_API_URL=https://cms.amanahselaraskarya.id \
  ask-frontend:latest
```

### Contoh Reverse Proxy Caddy (Otomatis TLS + HSTS)
```caddyfile
amanahselaraskarya.id {
    header Strict-Transport-Security "max-age=31536000; includeSubDomains"
    reverse_proxy 127.0.0.1:3000
}
```

---

## 4. Checklist Pra-Go-Live (Wajib Sebelum Publikasi)

- [ ] Hapus/ganti seluruh **4 listing `[CONTOH]`**, **3 artikel `[CONTOH]`**, dan **2 testimoni `[CONTOH]`** dengan data asli klien.
- [ ] Unggah foto properti & logo resmi melalui Dashboard Admin (`/admin/properti/:id` & `/admin/pengaturan`) agar tersimpan di WordPress Media Library (tidak bergantung pada URL eksternal Pinterest).
- [ ] Isi nomor WhatsApp resmi, email, alamat kantor, dan jam operasional asli di `/admin/pengaturan`.
- [ ] Pastikan `https://amanahselaraskarya.id/robots.txt` dan `/sitemap.xml` mengembalikan `HTTP 200`.
- [ ] Pastikan `curl -I https://amanahselaraskarya.id` menampilkan header `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, dan `Strict-Transport-Security`.
- [ ] Pastikan `/admin/login` mengembalikan `X-Robots-Tag: noindex, nofollow`.
- [ ] Uji end-to-end: login admin, tambah/edit properti, logout (verifikasi token lama tertolak), submit form Titip Jual & Survei, dan jalankan **Lighthouse** pada domain produksi.

---

## 5. Rencana Rollback

- **Frontend:** Rollback ke deployment/tag Docker sebelumnya (`git checkout <commit_sebelumnya>` atau rollback 1 klik di dashboard Vercel/Railway).
- **WordPress Plugin:** Simpan salinan folder `amanah-selaras-karya-core` versi sebelumnya + backup database MySQL harian sebelum memperbarui plugin.
