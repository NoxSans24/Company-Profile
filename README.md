# Amanah Selaras Karya — Headless WordPress + React Router SSR

Arsitektur website properti **Amanah Selaras Karya** yang memisahkan frontend SSR modern dari WordPress sebagai headless CMS.

## Struktur Workspace
- `frontend/` — React 19 + TypeScript + React Router v7 (Framework Mode SSR) + Vite + Tailwind CSS v4 + Radix UI + React Hook Form + Zod + Lucide React + Motion + Vitest.
- `wordpress/wp-content/plugins/amanah-selaras-karya-core/` — Plugin WordPress khusus (CPT `properti`, CPT `ask_faq`, private CPT `ask_inquiry`, halaman Pengaturan Bisnis, REST API publik & admin `ask/v1`).
- `DESIGN.md`, `PRD.md`, & `DEPLOYMENT.md` — Acuan sistem visual, spesifikasi produk, dan panduan deployment produksi.

---

## User Flow (Alur Pengguna Rinci)

### Diagram Alur Utama (Publik & Admin)

```mermaid
flowchart TD
    A["Pengunjung Membuka Website (/)"] --> B{"Tujuan Pengguna"}

    B -->|"Cari / Beli / Sewa"| C["Pencarian Cepat di Beranda atau Buka /katalog"]
    C --> D["Filter Katalog: Mode Tabs, Lokasi, Tipe, Harga, Luas, Kamar, Sort, Pagination"]
    D --> E["Detail Properti (/properti/:slug)"]
    E --> F["Eksplorasi: Galeri & Lightbox, Spesifikasi, Fasilitas, Peta Google Maps, Brosur PDF, Simulasi KPR"]
    F --> G{"Aksi Konversi"}
    G -->|"Chat Langsung"| WA["WhatsApp Agen (Pesan Pre-filled Konteks Unit)"]
    G -->|"Jadwalkan Survei"| H["Isi Formulir Survei -> Validasi Zod -> POST /ask/v1/inquiries"]

    B -->|"Pemilik Aset (Titip Jual / Sewa)"| I["Halaman Titip Jual / Sewa (/titip-jual)"]
    I --> J["Baca Alur Layanan -> Isi Formulir -> Validasi Zod -> POST /ask/v1/inquiries"]
    J --> K["Toast & Banner Sukses + Opsi Lanjut ke WhatsApp"]

    B -->|"Kenali Perusahaan / Edukasi"| L["Tentang Kami (/tentang-kami) & Artikel (/artikel -> /artikel/:slug)"]
    L --> WA

    B -->|"Tanya Jawab / Hubungi"| M["FAQ & Kontak (/kontak#faq)"]
    M --> N["Filter Category Pills FAQ & Accordion atau Kirim Form Konsultasi"]
    N --> H

    H --> DB[("WordPress CMS Database (ask_inquiry)")]
    J --> DB

    ADM["Administrator (/admin/login)"] --> AUTH["Login WordPress (POST /ask/v1/admin/login -> Token SHA-256)"]
    AUTH --> DASH["Dashboard Portofolio (/admin)"]
    DASH --> P1["Tambah / Edit Properti (/admin/properti/:id) -> Tampil Live di / & /katalog"]
    DASH --> P2["Kelola Leads (/admin/permintaan) -> Ubah Status & Ekspor CSV"]
    DASH --> P3["Editor Konten Web (/admin/konten) -> Update Hero, Profil, Testimoni, Footer"]
    DASH --> P4["Kelola Artikel (/admin/artikel) & Kelola FAQ (/admin/faq)"]
    DASH --> P5["Pengaturan Kontak & Identitas (/admin/pengaturan) -> WA, Alamat, Sosmed, Logo"]
    DB --> P2
```

---

### A. Alur Pengguna Publik (Pengunjung, Calon Pembeli/Penyewa, Pemilik Aset)

#### 1. Flow Pencarian & Penemuan Properti (B2C & B2B)
1. **Masuk ke Beranda (`/`):**
   - Pengunjung melihat Hero dinamis, **Pencarian Cepat** (*Lokasi*, *Tipe Properti*, *Harga Maksimal*), **Ringkasan Kepercayaan** (jumlah listing live dari CMS), **4 Keunggulan Layanan**, **Filosofi Kami**, **Properti Unggulan & Terbaru** (memprioritaskan properti sorotan utama), **Testimoni Klien**, dan form **Jadwalkan Kunjungan Privat**.
   - Pengunjung dapat mengisi Pencarian Cepat -> klik **Cari Properti** (diarahkan ke `/katalog?lokasi=...&tipe=...&max_harga=...`) atau langsung mengklik salah satu kartu properti.
2. **Menyaring di Katalog (`/katalog`):**
   - **Mode Tabs cepat** di header: `Semua` | `Dijual` | `Disewa`.
   - **Filter lanjutan** (Sidebar di Desktop; Slide-over Drawer via tombol **Filter** di Mobile): *Status Transaksi*, *Lokasi/Kawasan*, *Tipe Properti*, *Harga Maksimal*, *Luas Tanah Minimal*, *Luas Bangunan Minimal*, *Jumlah Kamar Tidur Minimal*.
   - **Pengurutan:** `Terbaru` | `Harga Terendah` | `Harga Tertinggi`.
   - **Pagination (`?page=`):** Navigasi halaman *Sebelumnya / Nomor Halaman / Berikutnya* dengan tetap mempertahankan filter & urutan aktif.
   - **State UI:** Menampilkan *Loading Skeleton* saat memuat, *Empty State* + tombol **Reset Semua Filter** bila tidak ada unit cocok, dan *Error State* + tombol **Coba Lagi** bila koneksi terganggu.
3. **Menilai Unit di Detail Properti (`/properti/:slug`):**
   - Melihat breadcrumb, badge status (`Tersedia`/`Siap Huni`/`Terjual`/`Tersewa`), harga, tombol **Bagikan Properti** (menyalin tautan + menampilkan *Toast*), dan tombol **Unduh Brosur PDF** (jika tersedia).
   - Menjelajahi **Galeri Multi-Foto** (panah Sebelumnya/Berikutnya, klik thumbnail, dan tombol **Perbesar** untuk *Lightbox* layar penuh).
   - Memeriksa **Spesifikasi** (LB, LT, KT, KM, Garasi), **Deskripsi & Kondisi Fisik**, **Legalitas Terverifikasi**, **Fasilitas Properti**, **Fasilitas Sekitar**, serta **Peta Lokasi Google Maps**.
   - Untuk unit **Dijual** (bila toggle KPR aktif): mencoba **Simulasi Estimasi Cicilan KPR** (slider DP 10%–50%, pilihan Tenor 5–25 Tahun, estimasi Suku Bunga) yang menghitung cicilan bulanan secara langsung beserta disclaimer non-mengikat.
4. **Konversi (Hubungi Agen / Jadwalkan Survei):**
   - **Jalur WhatsApp:** Klik **Hubungi Agen via WhatsApp** atau **Konsultasi KPR via WA** -> membuka `wa.me` dengan pesan otomatis berisi nama properti, lokasi, dan (opsional) angka simulasi KPR.
   - **Jalur Formulir Survei:** Isi *Nama Lengkap*, *Nomor WhatsApp*, *Rencana Hari/Catatan*, centang *Persetujuan Privasi* -> validasi **Zod** di client & sanitasi di server (`POST /ask/v1/inquiries`) -> tampil *Toast* & banner **Permintaan Terkirim**, data otomatis masuk ke antrean Admin `/admin/permintaan`.

#### 2. Flow Titip Jual / Sewa Properti (Pemilik Aset)
1. Pengunjung mengklik CTA **Titip Jual / Sewa** di Navbar, Hero Beranda, atau Footer -> membuka `/titip-jual`.
2. Membaca 3 langkah *Alur & Manfaat Layanan* (Verifikasi Data, Pemasaran Transparan, Pendampingan Survei & Negosiasi).
3. Mengisi formulir: *Status Transaksi* (`Titip Jual`/`Titip Sewa`), *Tipe Properti*, *Lokasi Properti*, *Nama Pemilik*, *Nomor WhatsApp Aktif*, *Catatan Tambahan*, dan centang *Persetujuan Privasi*.
4. Submit -> validasi Zod -> tersimpan ke WordPress (`POST /ask/v1/inquiries`, dilindungi honeypot & IP rate limit) -> tampil banner **Permintaan Berhasil Dikirim** + tombol **Lanjut ke WhatsApp** (bila terjadi gangguan jaringan, tetap tersedia tautan fallback langsung ke WhatsApp).

#### 3. Flow Kredibilitas, Edukasi & Bantuan
- **Tentang Kami (`/tentang-kami`):** Membaca profil *Siapa Kami*, cakupan layanan **Individu (B2C)** & **Pelaku Usaha (B2B)**, **Alur Pendampingan 4 Tahap**, **Visi & Misi**, serta **3 Keunggulan Layanan** -> CTA ke `/katalog` atau `/kontak`.
- **Artikel & Panduan (`/artikel` -> `/artikel/:slug`):** Menyaring artikel berdasarkan **Category Pills** (`Semua`, `Wawasan Area`, `Panduan KPR`, `Legalitas`, dll.) -> klik kartu untuk membaca artikel lengkap -> CTA **Konsultasi via WhatsApp**.
- **FAQ & Kontak (`/kontak`, `/faq` redirect ke `/kontak#faq`):**
  - Bagian atas: Info resmi (*WhatsApp*, *Email*, *Alamat Kantor*, *Jam Operasional*, *Media Sosial*) + **Formulir Pesan Konsultasi**.
  - Bagian bawah (`#faq`): Filter **Category Pills** + **Accordion** pertanyaan umum seputar transaksi, survei, legalitas, dan KPR.

#### 4. Flow Akses Cepat Mengambang (Seluruh Halaman Publik)
- **Popup WhatsApp (kiri bawah):** Klik tombol **WhatsApp** -> memilih topik cepat (*Cari/Beli Properti*, *Jadwalkan Survei*, *Titip Jual/Sewa*, *Konsultasi KPR*) + pesan tambahan -> klik **Mulai Chat di WhatsApp**.
- **Kembali ke Atas (kanan bawah):** Muncul otomatis saat halaman di-scroll > 320px untuk kembali ke atas secara halus.

---

### B. Alur Administrator (Dashboard Admin `/admin/*`)

#### 5. Flow Autentikasi & Keamanan Sesi
1. Admin membuka `/admin` -> jika belum memiliki token, otomatis diarahkan ke `/admin/login`.
2. Admin memasukkan kredensial akun WordPress (`edit_posts` / Administrator) -> `POST /ask/v1/admin/login` (dilindungi rate limit 10 percobaan / 10 menit) -> WordPress menerbitkan Bearer token acak 64-karakter (disimpan sebagai hash SHA-256 pada `_ask_api_tokens`, mendukung hingga 5 sesi aktif paralel dengan TTL 24 jam).
   - *Alternatif:* Tersedia tombol **Mode Pratinjau UI** untuk meninjau antarmuka tanpa menulis ke database WordPress.
3. Saat klik **Keluar** (`POST /ask/v1/admin/logout`), token sesi aktif langsung dicabut dari `_ask_api_tokens` tanpa memutus sesi valid di perangkat lain, lalu diarahkan kembali ke `/admin/login`.

#### 6. Flow Manajemen Portofolio Properti (`/admin` & `/admin/properti/:id`)
1. Di `/admin`, admin memantau **4 Kartu KPI** (*Total Portofolio*, *Nilai Portofolio Aktif*, *Survei & Titip Jual*, *Hot Listing Aktif*), mencari/menyaring berdasarkan *Wilayah* dan *Dijual/Disewa* (tabel lengkap di desktop; kartu responsif di mobile).
2. Admin dapat langsung menyalakan/mematikan switch **Sorotan**, membuka **Pratinjau**, mengklik **Edit**, atau menghapus unit melalui dialog konfirmasi aksesibel (**Radix ConfirmDialog**).
3. Klik **Tambah Unit** (`/admin/properti/baru`) atau **Edit** (`/admin/properti/:id`):
   - **Informasi Dasar:** Nama, Lokasi, Tujuan, Tipe, Legalitas, Harga (dengan pratinjau format Rupiah), Kondisi Fisik, Deskripsi.
   - **Spesifikasi & Fasilitas:** LB, LT, KT, KM, Garasi, chip **Fasilitas Unggulan** (klik toggle + input custom), Fasilitas Sekitar, URL Embed Google Maps.
   - **Galeri Foto & Brosur PDF:** Drag & drop multi-file ke Media Library WordPress (`POST /ask/v1/admin/media`, JPG/PNG/WebP/PDF maks. 10 MB) atau tempel URL foto, atur **Foto Utama**, **Ganti**, **Hapus**, serta unggah/tautkan **Brosur PDF**.
   - **Publikasi & Visibilitas (panel kanan):** Pilih *Status Unit* (`Tersedia`, `Siap Huni`, `Terjual`, `Tersewa`), toggle **Sorotan Utama Beranda**, toggle **Aktifkan Kalkulator KPR**, lihat **Pratinjau Singkat Katalog**, lalu klik **Simpan Properti**.

#### 7. Flow Manajemen Leads Survei & Titip Jual (`/admin/permintaan`)
1. Admin membuka `/admin/permintaan` -> melihat seluruh pesan masuk dari formulir publik (`Survei`, `Titip Jual`, `Kontak`).
2. Menyaring berdasarkan tab status (`Semua`, `Baru`, `Dihubungi`, `Terjadwal`, `Selesai`).
3. Mengklik salah satu item untuk membaca detail lengkap di panel kanan, memperbarui **Status Tindak Lanjut** (`PUT /ask/v1/admin/inquiries/{id}`), atau klik **Ekspor CSV** untuk mengunduh laporan leads.

#### 8. Flow Manajemen Konten Web, Artikel, FAQ & Pengaturan Kontak
- **Editor Konten Web (`/admin/konten`):** 4 tab (*Hero & Statistik*, *Tentang & Testimoni*, *FAQ & Artikel*, *Footer & Legal*) lengkap dengan upload foto banner/about, pemilihan *Properti Sorotan Utama*, manajemen *Testimoni Klien Terverifikasi*, dan **Pratinjau Ringkas Banner** live. Simpan otomatis me-revalidate data halaman publik.
- **Kelola Artikel (`/admin/artikel`):** Tulis, edit, atau hapus artikel edukasi WordPress lengkap dengan kategori dan foto sampul (`POST`/`PUT`/`DELETE /ask/v1/admin/articles`).
- **Kelola FAQ (`/admin/faq`):** Tambah atau hapus pertanyaan umum berkategori (`POST`/`DELETE /ask/v1/admin/faqs`) yang langsung tampil di `/kontak#faq`.
- **Pengaturan Kontak & Identitas (`/admin/pengaturan`):** Mengatur *Nomor WhatsApp Resmi*, *Jam Operasional*, *Template Pesan Otomatis WA*, *Pemberitahuan Privasi*, *Email*, *Alamat Kantor*, *Media Sosial* (Instagram/Facebook/YouTube), **Unggah Logo** (otomatis tampil di Header & Sidebar), dan info *Keamanan Akun Admin*.

---

## Menjalankan Secara Lokal (Terpisah)

### 1. Backend WordPress (CMS)
1. Salin atau pasang plugin `wordpress/wp-content/plugins/amanah-selaras-karya-core` ke instalasi WordPress Anda (misalnya LocalWP di `http://localhost:10011/`), lalu aktifkan di **WP Admin > Plugins**.
2. Buka **Settings > Permalinks**, pilih **Post name**, lalu klik **Save Changes**.
3. Buka **Settings > Amanah Selaras Karya** untuk mengisi Nomor WhatsApp resmi, pesan awal, email, alamat kantor, jam operasional, dan `URL Origin Frontend React` (`http://localhost:5173`).
4. Endpoint REST API yang tersedia (`ask/v1`):
   - **Publik:** `GET /properties`, `GET /properties/{slug}`, `GET /settings`, `GET /faqs`, `GET /articles`, `GET /articles/{slug}`, `POST /inquiries` (honeypot + rate limit IP).
   - **Admin (Bearer Token):** `POST /admin/login`, `POST /admin/logout`, `GET /admin/me`, CRUD `/admin/properties`, `/admin/inquiries`, `/admin/content`, `/admin/settings`, `/admin/faqs`, `/admin/articles`, dan `POST /admin/media`.

### 2. Frontend React SSR
1. Salin `frontend/.env.example` menjadi `frontend/.env` dan isi `WP_API_URL` serta `VITE_WP_API_URL` (contoh: `http://localhost:10011`).
2. Jalankan perintah berikut di folder `frontend/`:
   ```powershell
   npm install
   npm run dev
   ```
3. Pengujian, typecheck, build produksi & menjalankan server SSR (Windows PowerShell):
   ```powershell
   npm test
   npm run typecheck
   npm run build
   $env:NODE_ENV="production"; npm run start
   ```

## Kebutuhan Hosting & Panduan Deployment
**Penting:** Hosting shared WordPress/PHP standar **tidak** dapat menjalankan frontend React Router SSR secara otomatis.
- **CMS (WordPress):** Hosting PHP 8.1+ & MySQL/MariaDB ber-HTTPS (misalnya subdomain `cms.amanahselaraskarya.id`).
- **Frontend (React SSR):** Platform hosting Node.js 20/22+ (misalnya Vercel, Railway, Fly.io, atau VPS Docker dengan Caddy/Nginx reverse proxy) dengan environment variable `WP_API_URL` dan `VITE_WP_API_URL` diarahkan ke domain CMS.
- Lihat panduan lengkap langkah demi langkah (termasuk `Dockerfile`, konfigurasi CORS, dan checklist pra-go-live) pada [DEPLOYMENT.md](DEPLOYMENT.md).
