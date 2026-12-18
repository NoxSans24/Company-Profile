# Amanah Selaras Karya — Headless WordPress + React Router SSR

Arsitektur website properti **Amanah Selaras Karya** yang memisahkan frontend SSR modern dari WordPress sebagai headless CMS.

## Struktur Workspace
- `frontend/` — React 19 + TypeScript + React Router v7 (Framework Mode SSR) + Vite + Tailwind CSS v4 + Radix UI + React Hook Form + Zod + Lucide React + Motion.
- `wordpress/wp-content/plugins/amanah-selaras-karya-core/` — Plugin WordPress khusus (CPT `properti`, CPT `ask_faq`, private CPT `ask_inquiry`, halaman Pengaturan Bisnis, dan REST API `ask/v1`).
- `DESIGN.md` & `PRD.md` — Acuan sistem visual dan spesifikasi produk.

## Menjalankan Secara Lokal (Terpisah)

### 1. Backend WordPress (CMS)
1. Salin atau pasang plugin `wordpress/wp-content/plugins/amanah-selaras-karya-core` ke instalasi WordPress Anda (misalnya LocalWP di `http://localhost:10011/`), lalu aktifkan di **WP Admin > Plugins**.
2. Buka **Settings > Amanah Selaras Karya** untuk mengisi Nomor WhatsApp resmi, pesan awal, email, alamat kantor, jam operasional, dan `URL Origin Frontend React` (`http://localhost:5173`).
3. Tambahkan listing properti pada menu **Properti** dan pertanyaan pada menu **FAQ**.
4. Endpoint REST API yang tersedia:
   - `GET /wp-json/ask/v1/properties`
   - `GET /wp-json/ask/v1/properties/{slug}`
   - `GET /wp-json/ask/v1/settings`
   - `GET /wp-json/ask/v1/faqs`
   - `POST /wp-json/ask/v1/inquiries` (dengan honeypot & rate limiting IP)

### 2. Frontend React SSR
1. Salin `frontend/.env.example` menjadi `frontend/.env` dan isi `WP_API_URL` serta `VITE_WP_API_URL` (contoh: `http://localhost:10011`).
2. Jalankan perintah berikut di folder `frontend/`:
   ```powershell
   npm install
   npm run dev
   ```
3. Build produksi & jalankan server SSR (Windows PowerShell):
   ```powershell
   npm run build
   $env:NODE_ENV="production"; npm run start
   ```

## Kebutuhan Hosting Produksi
**Penting:** Hosting shared WordPress/PHP standar **tidak** dapat menjalankan frontend React Router SSR secara otomatis.
- **CMS (WordPress):** Hosting PHP 8.1+ & MySQL/MariaDB (misalnya subdomain `cms.amanahselaraskarya.id`).
- **Frontend (React SSR):** Platform hosting Node.js 20+ (misalnya Vercel, Railway, Fly.io, Cloudflare, atau VPS dengan Node.js + Nginx reverse proxy) dengan environment variable `WP_API_URL` dan `VITE_WP_API_URL` diarahkan ke domain CMS.
