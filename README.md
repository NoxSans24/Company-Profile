
<div align="center">

# AMANAH SELARAS KARYA

### PROPERTY MANAGEMENT & DIGITAL EXPERIENCE

**Headless WordPress · React Router SSR**

A modern property platform built with a decoupled architecture.

<br/>

![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-v7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![WordPress](https://img.shields.io/badge/WordPress-Headless-21759B?style=flat-square&logo=wordpress&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.1+-777BB4?style=flat-square&logo=php&logoColor=white)

<br/>

*Redefining the property experience through modern technology.*

</div>

---

## ◈ Struktur Workspace

Project **Amanah Selaras Karya** menggunakan arsitektur terpisah antara frontend dan backend CMS. Pendekatan ini memungkinkan pengembangan antarmuka, pengelolaan konten, dan layanan API berjalan secara independen.

| Directory | Description |
|:--|:--|
| `frontend/` | React 19 + TypeScript + React Router v7 (Framework Mode SSR) + Vite + Tailwind CSS v4 + Radix UI + React Hook Form + Zod + Lucide React + Vitest. |
| `wordpress/wp-content/plugins/amanah-selaras-karya-core/` | Plugin WordPress khusus yang menyediakan CPT `properti`, CPT `ask_faq`, private CPT `ask_inquiry`, halaman Pengaturan Bisnis, serta REST API publik dan admin `ask/v1`. |

---

## ◈ User Flow (Alur Pengguna Rinci)

Bagian ini menjelaskan alur interaksi pengguna pada website publik dan dashboard administrator, mulai dari pencarian properti hingga pengelolaan data melalui WordPress.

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

**01 — Masuk ke Beranda (`/`)**

Pengunjung melihat berbagai informasi utama yang disediakan pada halaman beranda:

- Hero dinamis.
- **Pencarian Cepat** berdasarkan *Lokasi*, *Tipe Properti*, dan *Harga Maksimal*.
- **Ringkasan Kepercayaan**, menampilkan jumlah listing live dari CMS.
- **4 Keunggulan Layanan**.
- **Filosofi Kami**.
- **Properti Unggulan & Terbaru**, dengan prioritas pada properti sorotan utama.
- **Testimoni Klien**.
- Form **Jadwalkan Kunjungan Privat**.

Pengunjung dapat mengisi Pencarian Cepat kemudian klik **Cari Properti** untuk diarahkan ke:

`/katalog?lokasi=...&tipe=...&max_harga=...`

Pengunjung juga dapat langsung memilih salah satu kartu properti.

**02 — Menyaring di Katalog (`/katalog`)**

Fitur pencarian dan penyaringan properti meliputi:

- **Mode Tabs cepat** di header:
  - `Semua`
  - `Dijual`
  - `Disewa`
- **Filter lanjutan**:
  - Sidebar pada Desktop.
  - Slide-over Drawer melalui tombol **Filter** pada Mobile.
  - Status Transaksi.
  - Lokasi/Kawasan.
  - Tipe Properti.
  - Harga Maksimal.
  - Luas Tanah Minimal.
  - Luas Bangunan Minimal.
  - Jumlah Kamar Tidur Minimal.
- **Pengurutan**:
  - `Terbaru`
  - `Harga Terendah`
  - `Harga Tertinggi`
- **Pagination (`?page=`)**:
  - Navigasi halaman Sebelumnya.
  - Nomor Halaman.
  - Berikutnya.
  - Filter dan urutan aktif tetap dipertahankan ketika berpindah halaman.

**State UI:**

- *Loading Skeleton* ketika data sedang dimuat.
- *Empty State* beserta tombol **Reset Semua Filter** ketika tidak ditemukan unit yang sesuai.
- *Error State* beserta tombol **Coba Lagi** ketika koneksi mengalami gangguan.

**03 — Menilai Unit di Detail Properti (`/properti/:slug`)**

Pengunjung dapat melihat informasi properti secara lengkap:

- Breadcrumb navigasi.
- Badge status properti:
  - `Tersedia`
  - `Siap Huni`
  - `Terjual`
  - `Tersewa`
- Informasi harga.
- Tombol **Bagikan Properti**, untuk menyalin tautan dan menampilkan *Toast*.
- Tombol **Unduh Brosur PDF**, apabila tersedia.

**Galeri Properti:**

- Galeri multi-foto.
- Navigasi foto Sebelumnya/Berikutnya.
- Pemilihan foto melalui thumbnail.
- Tombol **Perbesar** untuk membuka *Lightbox* layar penuh.

**Informasi Properti:**

- Spesifikasi LB, LT, KT, KM, dan Garasi.
- Deskripsi dan Kondisi Fisik.
- Legalitas Terverifikasi.
- Fasilitas Properti.
- Fasilitas Sekitar.
- Peta Lokasi Google Maps.

**Simulasi KPR:**

Untuk unit **Dijual**, apabila toggle KPR aktif, pengunjung dapat mencoba simulasi estimasi cicilan:

- Slider DP 10%–50%.
- Pilihan Tenor 5–25 Tahun.
- Estimasi Suku Bunga.
- Perhitungan cicilan bulanan secara langsung.
- Disclaimer bahwa simulasi bersifat estimasi dan tidak mengikat.

**04 — Konversi (Hubungi Agen / Jadwalkan Survei)**

Tersedia dua jalur konversi:

**Jalur WhatsApp**

Pengunjung dapat memilih:

- **Hubungi Agen via WhatsApp**.
- **Konsultasi KPR via WA**.

Sistem membuka `wa.me` dengan pesan otomatis yang memuat nama properti, lokasi, dan secara opsional angka simulasi KPR.

**Jalur Formulir Survei**

Pengunjung mengisi:

- Nama Lengkap.
- Nomor WhatsApp.
- Rencana Hari/Catatan.
- Persetujuan Privasi.

Proses pengiriman:

1. Validasi menggunakan Zod pada client.
2. Sanitasi data pada server.
3. Pengiriman melalui `POST /ask/v1/inquiries`.
4. Menampilkan *Toast* dan banner **Permintaan Terkirim**.
5. Data otomatis masuk ke antrean Admin `/admin/permintaan`.

---

#### 2. Flow Titip Jual / Sewa Properti (Pemilik Aset)

Alur ini ditujukan kepada pemilik properti yang ingin menitipkan aset untuk dijual atau disewakan.

1. Pengunjung mengklik CTA **Titip Jual / Sewa** pada Navbar, Hero Beranda, atau Footer, kemudian diarahkan ke `/titip-jual`.
2. Pengunjung membaca 3 langkah *Alur & Manfaat Layanan*:
   - Verifikasi Data.
   - Pemasaran Transparan.
   - Pendampingan Survei & Negosiasi.
3. Pengunjung mengisi formulir dengan informasi:
   - Status Transaksi (`Titip Jual` / `Titip Sewa`).
   - Tipe Properti.
   - Lokasi Properti.
   - Nama Pemilik.
   - Nomor WhatsApp Aktif.
   - Catatan Tambahan.
   - Persetujuan Privasi.
4. Setelah formulir dikirim:
   - Validasi menggunakan Zod.
   - Data dikirim ke WordPress melalui `POST /ask/v1/inquiries`.
   - Permintaan dilindungi honeypot dan IP rate limit.
   - Sistem menampilkan banner **Permintaan Berhasil Dikirim**.
   - Tersedia tombol **Lanjut ke WhatsApp**.

Apabila terjadi gangguan jaringan, pengunjung tetap memiliki tautan fallback langsung menuju WhatsApp.

---

#### 3. Flow Kredibilitas, Edukasi & Bantuan

**Tentang Kami (`/tentang-kami`)**

Pengunjung dapat membaca:

- Profil *Siapa Kami*.
- Cakupan layanan **Individu (B2C)** dan **Pelaku Usaha (B2B)**.
- **Alur Pendampingan 4 Tahap**.
- Visi & Misi.
- **3 Keunggulan Layanan**.

Tersedia CTA menuju `/katalog` atau `/kontak`.

**Artikel & Panduan (`/artikel` → `/artikel/:slug`)**

Fitur artikel meliputi:

- Filter artikel berdasarkan **Category Pills**:
  - `Semua`
  - `Wawasan Area`
  - `Panduan KPR`
  - `Legalitas`
  - Dan kategori lainnya.
- Kartu artikel untuk membuka konten lengkap.
- CTA **Konsultasi via WhatsApp**.

**FAQ & Kontak (`/kontak`, `/faq` redirect ke `/kontak#faq`)**

Bagian atas halaman menampilkan informasi resmi:

- WhatsApp.
- Email.
- Alamat Kantor.
- Jam Operasional.
- Media Sosial.
- **Formulir Pesan Konsultasi**.

Bagian bawah (`#faq`) menyediakan:

- Filter **Category Pills**.
- Accordion pertanyaan umum.
- Informasi seputar transaksi, survei, legalitas, dan KPR.

---

#### 4. Flow Akses Cepat Mengambang (Seluruh Halaman Publik)

**Popup WhatsApp (kiri bawah)**

Pengunjung dapat mengklik tombol WhatsApp untuk memilih topik cepat:

- Cari/Beli Properti.
- Jadwalkan Survei.
- Titip Jual/Sewa.
- Konsultasi KPR.

Pengunjung juga dapat menambahkan pesan tambahan sebelum mengklik **Mulai Chat di WhatsApp**.

**Kembali ke Atas (kanan bawah)**

Tombol muncul secara otomatis ketika halaman di-scroll lebih dari 320px. Tombol digunakan untuk kembali ke bagian atas halaman dengan animasi scroll yang halus.

---

### B. Alur Administrator (Dashboard Admin `/admin/*`)

#### 5. Flow Autentikasi & Keamanan Sesi

1. Admin membuka `/admin`.
   - Jika belum memiliki token, sistem otomatis mengarahkan admin ke `/admin/login`.
2. Admin memasukkan kredensial akun WordPress dengan kapabilitas `edit_posts` / Administrator.
3. Sistem mengirim permintaan melalui `POST /ask/v1/admin/login`.
   - Dilindungi rate limit 10 percobaan / 10 menit.
   - WordPress menerbitkan Bearer token acak 64-karakter.
   - Token disimpan sebagai hash SHA-256 pada `_ask_api_tokens`.
   - Mendukung hingga 5 sesi aktif paralel.
   - TTL sesi selama 24 jam.

**Alternatif:**

Tersedia tombol **Mode Pratinjau UI** untuk meninjau antarmuka tanpa menulis data ke database WordPress.

**Logout**

Ketika admin mengklik **Keluar**:

1. Sistem mengirim `POST /ask/v1/admin/logout`.
2. Token sesi aktif langsung dicabut dari `_ask_api_tokens`.
3. Sesi valid pada perangkat lain tidak ikut diputus.
4. Admin diarahkan kembali ke `/admin/login`.

---

#### 6. Flow Manajemen Portofolio Properti (`/admin` & `/admin/properti/:id`)

**Dashboard Portofolio (`/admin`)**

Admin dapat memantau 4 Kartu KPI:

- **Total Portofolio**.
- **Nilai Portofolio Aktif**.
- **Survei & Titip Jual**.
- **Hot Listing Aktif**.

Tersedia pencarian dan penyaringan berdasarkan:

- Wilayah.
- Dijual/Disewa.

Tampilan data menyesuaikan perangkat:

- Tabel lengkap pada Desktop.
- Kartu responsif pada Mobile.

**Aksi Manajemen Properti**

Admin dapat:

- Menyalakan/mematikan switch **Sorotan**.
- Membuka **Pratinjau**.
- Mengklik **Edit**.
- Menghapus unit melalui dialog konfirmasi aksesibel (**Radix ConfirmDialog**).

**Tambah dan Edit Properti**

Admin dapat mengakses:

- Tambah Unit: `/admin/properti/baru`.
- Edit Unit: `/admin/properti/:id`.

Formulir dibagi menjadi beberapa bagian:

**Informasi Dasar**

- Nama.
- Lokasi.
- Tujuan.
- Tipe.
- Legalitas.
- Harga dengan pratinjau format Rupiah.
- Kondisi Fisik.
- Deskripsi.

**Spesifikasi & Fasilitas**

- Luas Bangunan (LB).
- Luas Tanah (LT).
- Kamar Tidur (KT).
- Kamar Mandi (KM).
- Garasi.
- Chip **Fasilitas Unggulan** dengan fitur toggle dan input custom.
- Fasilitas Sekitar.
- URL Embed Google Maps.

**Galeri Foto & Brosur PDF**

Admin dapat mengelola media melalui:

- Drag & drop multi-file ke Media Library WordPress melalui `POST /ask/v1/admin/media`.
- Format JPG, PNG, WebP, dan PDF.
- Ukuran maksimal 10 MB.
- Menempelkan URL foto.
- Mengatur **Foto Utama**.
- Mengganti dan menghapus foto.
- Mengunggah atau menautkan **Brosur PDF**.

**Publikasi & Visibilitas**

Melalui panel kanan, admin dapat:

- Memilih Status Unit (`Tersedia`, `Siap Huni`, `Terjual`, `Tersewa`).
- Mengaktifkan atau menonaktifkan **Sorotan Utama Beranda**.
- Mengaktifkan atau menonaktifkan **Kalkulator KPR**.
- Melihat **Pratinjau Singkat Katalog**.
- Mengklik **Simpan Properti**.

---

#### 7. Flow Manajemen Leads Survei & Titip Jual (`/admin/permintaan`)

1. Admin membuka `/admin/permintaan`.
2. Admin melihat seluruh pesan masuk dari formulir publik:
   - `Survei`
   - `Titip Jual`
   - `Kontak`
3. Admin dapat menyaring data berdasarkan tab status:
   - `Semua`
   - `Baru`
   - `Dihubungi`
   - `Terjadwal`
   - `Selesai`
4. Admin mengklik salah satu item untuk membaca detail lengkap melalui panel kanan.
5. Admin dapat memperbarui **Status Tindak Lanjut** melalui `PUT /ask/v1/admin/inquiries/{id}`.
6. Admin juga dapat mengklik **Ekspor CSV** untuk mengunduh laporan leads.

---

#### 8. Flow Manajemen Konten Web, Artikel, FAQ & Pengaturan Kontak

**Editor Konten Web (`/admin/konten`)**

Tersedia 4 tab pengelolaan:

- **Hero & Statistik**
- **Tentang & Testimoni**
- **FAQ & Artikel**
- **Footer & Legal**

Fitur yang tersedia:

- Upload foto banner/about.
- Pemilihan **Properti Sorotan Utama**.
- Manajemen **Testimoni Klien Terverifikasi**.
- **Pratinjau Ringkas Banner** secara live.

Penyimpanan konten secara otomatis melakukan revalidate data halaman publik.

**Kelola Artikel (`/admin/artikel`)**

Admin dapat:

- Menulis artikel edukasi WordPress.
- Mengedit artikel.
- Menghapus artikel.
- Mengatur kategori.
- Mengatur foto sampul.

Endpoint yang digunakan:

`POST /ask/v1/admin/articles`

`PUT /ask/v1/admin/articles`

`DELETE /ask/v1/admin/articles`

**Kelola FAQ (`/admin/faq`)**

Admin dapat:

- Menambahkan pertanyaan umum berkategori.
- Menghapus pertanyaan umum.
- Mengelola konten FAQ yang langsung ditampilkan pada `/kontak#faq`.

Endpoint:

- `POST /ask/v1/admin/faqs`
- `DELETE /ask/v1/admin/faqs`

**Pengaturan Kontak & Identitas (`/admin/pengaturan`)**

Admin dapat mengatur:

- Nomor WhatsApp Resmi.
- Jam Operasional.
- Template Pesan Otomatis WA.
- Pemberitahuan Privasi.
- Email.
- Alamat Kantor.
- Media Sosial (Instagram/Facebook/YouTube).
- **Unggah Logo**, yang otomatis tampil di Header & Sidebar.
- Informasi **Keamanan Akun Admin**.

---

## ◈ Menjalankan Secara Lokal (Terpisah)

Project dijalankan secara terpisah antara WordPress sebagai CMS dan React sebagai frontend SSR.

### 1. Backend WordPress (CMS)

**Langkah 01 — Pasang Plugin**

Salin atau pasang plugin:

`wordpress/wp-content/plugins/amanah-selaras-karya-core`

Ke instalasi WordPress Anda, misalnya LocalWP pada:

`http://localhost:10011/`

Kemudian aktifkan plugin melalui:

**WP Admin → Plugins**

**Langkah 02 — Konfigurasi Permalink**

1. Buka **Settings → Permalinks**.
2. Pilih **Post name**.
3. Klik **Save Changes**.

**Langkah 03 — Konfigurasi Pengaturan Bisnis**

Buka:

**Settings → Amanah Selaras Karya**

Isi konfigurasi berikut:

- Nomor WhatsApp resmi.
- Pesan awal.
- Email.
- Alamat kantor.
- Jam operasional.
- `URL Origin Frontend React` dengan nilai:

`http://localhost:5173`

**Langkah 04 — REST API**

Endpoint REST API menggunakan namespace:

`ask/v1`

**Public API**

| Method | Endpoint | Description |
|:--|:--|:--|
| `GET` | `/properties` | Mengambil daftar properti. |
| `GET` | `/properties/{slug}` | Mengambil detail properti. |
| `GET` | `/settings` | Mengambil pengaturan bisnis. |
| `GET` | `/faqs` | Mengambil daftar FAQ. |
| `GET` | `/articles` | Mengambil daftar artikel. |
| `GET` | `/articles/{slug}` | Mengambil detail artikel. |
| `POST` | `/inquiries` | Mengirim inquiry dengan honeypot dan IP rate limit. |

**Admin API (Bearer Token)**

| Method | Endpoint | Description |
|:--|:--|:--|
| `POST` | `/admin/login` | Autentikasi administrator. |
| `POST` | `/admin/logout` | Mengakhiri sesi aktif. |
| `GET` | `/admin/me` | Mengambil informasi sesi admin. |
| CRUD | `/admin/properties` | Pengelolaan properti. |
| CRUD | `/admin/inquiries` | Pengelolaan inquiry dan leads. |
| CRUD | `/admin/content` | Pengelolaan konten website. |
| CRUD | `/admin/settings` | Pengelolaan pengaturan website. |
| CRUD | `/admin/faqs` | Pengelolaan FAQ. |
| CRUD | `/admin/articles` | Pengelolaan artikel. |
| `POST` | `/admin/media` | Upload media. |

---

### 2. Frontend React SSR

**Langkah 01 — Masuk ke Direktori Frontend**

```powershell
cd frontend
```

**Langkah 02 — Konfigurasi Environment**

Salin file:

`frontend/.env.example`

Menjadi:

`frontend/.env`

Isi konfigurasi berikut:

```env
# WordPress REST API Base URL (dipakai proxy server /api/wp)
WP_API_URL=http://localhost:10011
# Harus sama dengan define('ASK_PROXY_SECRET', '...') di wp-config.php
ASK_PROXY_SECRET=
```

Sesuaikan URL dengan alamat instalasi WordPress lokal Anda.

**Langkah 03 — Install Dependencies**

```powershell
npm install
```

**Langkah 04 — Jalankan Development Server**

```powershell
npm run dev
```

**Langkah 05 — Testing, Typecheck & Production Build**

Jalankan pengujian:

```powershell
npm test
```

Jalankan pemeriksaan TypeScript:

```powershell
npm run typecheck
```

Build aplikasi:

```powershell
npm run build
```

Jalankan server SSR dalam mode production:

```powershell
$env:NODE_ENV="production"; npm run start
```

---

## ◈ Kebutuhan Hosting & Panduan Deployment

> **IMPORTANT**
>
> Hosting shared WordPress/PHP standar tidak dapat menjalankan frontend React Router SSR secara otomatis. Frontend dan CMS membutuhkan lingkungan hosting yang sesuai dengan teknologi masing-masing.

### CMS — WordPress

Persyaratan hosting:

- PHP 8.1 atau lebih baru.
- MySQL/MariaDB.
- HTTPS aktif.
- Dukungan WordPress REST API.
- Konfigurasi CORS sesuai domain frontend.

Contoh penggunaan subdomain:

`cms.amanahselaraskarya.id`

### Frontend — React SSR

Frontend membutuhkan platform hosting yang mendukung Node.js 20/22+.

Beberapa pilihan platform:

- Vercel.
- Railway.
- Fly.io.
- VPS dengan Docker.
- Caddy/Nginx sebagai reverse proxy.

Environment variable berikut harus diarahkan ke domain CMS:

```env
WP_API_URL=https://cms.amanahselaraskarya.id
ASK_PROXY_SECRET=<string-acak-panjang-sama-dengan-wp-config>
```

Pastikan konfigurasi CORS, koneksi API, dan environment production telah disesuaikan sebelum aplikasi dipublikasikan.

### Operasional, Snapshot & Rollback

- **Mode snapshot** (`DEMO_SNAPSHOT=1` / `VITE_DEMO_SNAPSHOT=1`): halaman publik membaca data beku dari `frontend/app/lib/demo-snapshot.json`, sedangkan dashboard admin tetap menulis ke WordPress. Perubahan konten CMS **tidak** tampil di halaman publik sampai snapshot di-refresh: `cd frontend && node scripts/snapshot-wp.mjs`, lalu commit + push. Untuk tampil real-time tanpa snapshot, hapus `DEMO_SNAPSHOT`/`VITE_DEMO_SNAPSHOT` di Vercel dan arahkan `WP_API_URL` ke CMS permanen (bukan tunnel sementara).
- **Form & admin**: browser memanggil proxy same-origin `/api/wp/*` (`frontend/app/routes/api.wp.$.tsx`) yang diteruskan ke `WP_API_URL` di server, termasuk unggah media (multipart). Pastikan `WP_API_URL` mengarah ke CMS yang bisa diakses; bila CMS mati, form menampilkan error dan tautan fallback WhatsApp (tidak lagi mengaku sukses).
- **Environment Vercel**: set `WP_API_URL`, `ASK_PROXY_SECRET` (sama dengan `define('ASK_PROXY_SECRET', '...')` di `wp-config.php` WordPress agar IP klien asli diteruskan untuk rate limit), dan `DEMO_SNAPSHOT`/`VITE_DEMO_SNAPSHOT` bila memakai snapshot. Perubahan env berlaku setelah redeploy.
- **CORS WordPress**: untuk CMS remote, isi `URL Origin Frontend React (CORS)` di Pengaturan WordPress atau definisikan `ASK_FRONTEND_ORIGIN` di `wp-config.php`. Wildcard `*.vercel.app` tidak lagi diizinkan otomatis.
- **Rollback**: `npx vercel rollback` (atau Deployments → Promote di dashboard Vercel) untuk mengembalikan deployment; `git revert <commit>` untuk kode/snapshot.
- **CI**: `.github/workflows/ci.yml` menjalankan typecheck, unit test, build frontend, dan `php -l` plugin WordPress pada setiap push/PR.

---

<div align="center">

### AMANAH SELARAS KARYA

**A Modern Approach to Property Experience.**

*Powered by Headless WordPress & React Router SSR.*

</div>
