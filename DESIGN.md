# Design System & UX Direction: Amanah Selaras Karya

Dokumen ini mencatat arah visual dan perilaku UX untuk website Amanah Selaras Karya berdasarkan brief klien, file Figma `properti`, serta audit desain tanggal 18 Desember 2026. Untuk kebutuhan produk dan kriteria penerimaan, lihat [PRD.md](PRD.md).

## Tujuan pengalaman

Website membantu calon pembeli atau penyewa menemukan properti yang cocok, memahami informasinya, lalu menghubungi agen. Pemilik aset harus dapat memahami layanan titip jual/sewa dan mengirim permintaan konsultasi. Seluruh pengalaman perlu menyampaikan amanah, transparan, dan didampingi sampai proses transaksi.

## Prinsip desain

- **Terpercaya dan tenang:** gunakan ruang kosong, susunan informasi yang rapi, serta visual properti yang jelas.
- **Utamakan informasi:** harga, lokasi, status, kondisi, spesifikasi, dan legalitas tampil dengan bahasa lugas. Jangan menyamarkan biaya atau kekurangan properti.
- **Aksi mudah ditemukan:** pencarian, lihat detail, WhatsApp, survei, dan titip jual/sewa memiliki hierarki tombol yang konsisten.
- **Data harus jujur:** statistik, testimoni, alamat, fasilitas, harga, dan klaim legal hanya ditampilkan dari sumber terverifikasi. Jika belum tersedia, gunakan placeholder editorial yang jelas atau hilangkan dari tampilan publik.
- **Mobile setara dengan desktop:** semua halaman publik memiliki rancangan mobile; fungsi utama tidak boleh hilang di layar kecil.

## Identitas visual dan token

Palet berikut mendokumentasikan desain Figma yang ada. Rasio pemakaian adalah panduan visual, bukan ukuran yang harus dipaksakan pada setiap layar.

| Token | Nilai | Penggunaan |
|---|---|---|
| Kanvas hangat | `#FFF7F5` | Latar utama dan area bernapas |
| Teal utama | `#2B687B` | Struktur, elemen brand, highlight, navigasi |
| Teal muda | `#8CC7C3` | Aksen sekunder, panel pencarian, penanda |
| Teal footer | `#1F4E5D` | Footer dan bidang gelap |
| Merah aksi | `#DB1B1A` | CTA prioritas dan harga, gunakan selektif |
| Teks sekunder | `#3F6875` | Informasi sekunder di atas latar terang |
| Putih | `#FFFFFF` | Kartu dan bidang konten |

**Penggunaan warna:** merah hanya untuk tindakan prioritas atau informasi yang memang perlu menonjol; jangan menjadikan semua tombol merah. Pastikan warna teks dan kontrol memenuhi kontras WCAG AA pada kombinasi final. Klaim audit kontras harus didukung pengukuran sebelum dianggap lulus.

## Tipografi

- **Playfair Display:** heading editorial dan harga properti (dengan `lining-nums tabular-nums` agar nominal Rupiah sejajar rapi).
- **DM Sans:** navigasi, isi, spesifikasi unit, label, formulir, tabel, dan data antarmuka.
- Gunakan skala ukuran yang konsisten, panjang baris yang nyaman, dan label yang tidak bergantung pada placeholder saja.

## Grid, bentuk, dan komponen

- Unit jarak dasar: grid `4px`.
- Radius kartu: `8px`; input: `6px`; tombol: `4px`.
- Target sentuh minimum: `44 × 44px` pada layar sentuh.
- Gunakan kartu listing yang konsisten: foto, status jual/sewa, lokasi, harga, tipe, luas, jumlah kamar (jika ada), dan akses ke detail.
- Beri variasi hierarki pada konten penting, bukan mengulang barisan kartu seragam untuk setiap pesan.
- Ikon harus membantu mengenali fungsi atau konteks properti; hindari ikon dekoratif tanpa makna.

## Struktur halaman dan sumber Figma

Papan Figma mencatat 23 frame: 8 halaman publik desktop, 8 pasangan mobile berukuran rancangan 390px, 6 layar admin, dan 1 frame UI states.

| Halaman publik | Tujuan UX |
|---|---|
| Beranda | Menjelaskan layanan, memberi pencarian cepat, menampilkan listing unggulan, dan menyediakan jalur pembeli serta pemilik aset. |
| Katalog Properti | Menelusuri listing jual/sewa dengan filter dan pengurutan. |
| Detail Properti | Menilai properti melalui foto, harga, spesifikasi, lokasi, kondisi, legalitas terverifikasi, lalu menghubungi agen atau menjadwalkan survei. |
| Titip Jual / Sewa | Menjelaskan proses layanan dan mengumpulkan permintaan konsultasi dari pemilik aset. |
| Tentang Kami | Menyampaikan profil, visi misi, dan keunggulan layanan. |
| Kontak | Menyediakan saluran komunikasi, alamat, jam operasional, nomor WhatsApp, dan email setelah datanya dikonfirmasi. |
| FAQ | Menjawab pertanyaan alur transaksi, legalitas, survei, dan bantuan KPR tanpa memberi jaminan yang belum disetujui. |
| Artikel | Menyajikan edukasi properti, tips KPR, atau informasi area. Konten ini opsional menurut brief dan perlu keputusan prioritas sebelum rilis. |

### Layar operasional

Figma juga memuat 6 frame admin. Kumpulan ini berada di luar sitemap publik klien, namun dapat mendukung pembaruan listing serta penanganan lead dan permintaan survei. Rincian peran, akses, dan alur kerja admin perlu disepakati sebelum implementasi; jangan menganggap semua layar admin wajib rilis pada tahap pertama.

## Perilaku dan state antarmuka

- Katalog dan layar admin berbasis data menyediakan state **loading**, **empty**, dan **error**, selain kondisi normal.
- Filter aktif, jumlah hasil, pengurutan, dan aksi hapus filter harus terlihat dan dapat digunakan pada mobile.
- Formulir memberi label, validasi yang dapat dipahami, status pengiriman, konfirmasi berhasil, dan jalur pemulihan jika gagal.
- CTA WhatsApp menyertakan konteks properti atau permintaan bila relevan. Nomor dan format pesan harus berasal dari data bisnis yang dikonfirmasi.
- Navigasi dan tombol harus memiliki fokus keyboard yang terlihat serta nama aksesibel.
- Hindari animasi dekoratif; gunakan transisi singkat hanya jika membantu memahami perubahan state.

## Konten, privasi, dan kepercayaan

- Jangan memublikasikan data listing, identitas pemilik, nomor pribadi, atau dokumen legal tanpa otorisasi.
- Minta hanya data calon klien yang diperlukan untuk menindaklanjuti permintaan dan jelaskan tujuan pengumpulannya.
- Jangan membuat angka penjualan, tingkat kepuasan, kecepatan respons, testimoni, atau jaminan transaksi.
- Legalitas seperti SHM, AJB, balik nama, dan KPR dijelaskan sebagai bantuan proses sesuai kasus, bukan jaminan hasil atau pengganti nasihat profesional.

## Catatan verifikasi

Audit Figma menyebut pasangan mobile 390px dan frame UI states. Itu adalah inventaris rancangan, bukan bukti hasil implementasi, responsivitas perangkat nyata, atau kelulusan aksesibilitas. Verifikasi visual, kontras, keyboard, dan state perlu dilakukan saat prototipe atau implementasi tersedia.
