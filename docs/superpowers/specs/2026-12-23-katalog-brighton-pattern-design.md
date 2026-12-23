# Katalog Properti Pola Brighton — Design Singkat

Tanggal: 2026-12-23
Branch: `feat/katalog-brighton-pattern`
Status: Menunggu persetujuan
Ukuran: Perubahan frontend kecil (halaman katalog + komponen kartu bersama)

## Intent

Klien ingin katalog properti mengikuti pola filter dan kartu listing Brighton.co.id: ringkas, padat, mudah dipindai, dan langsung mendorong calon pembeli/penyewa ke WhatsApp. Identitas visual ASK (warna, font, logo) tetap dipertahankan.

## Goals

- Header katalog ringkas (breadcrumb, judul, deskripsi singkat) tanpa hero editorial melengkung dan category chip.
- Bar filter mengikuti Brighton:
  - Tab status: Semua, Dijual, Disewa.
  - Input lokasi/kawasan dengan saran dari data filter (mendukung ketik sebagian, tetap memakai parameter `lokasi`).
  - Pilih tipe properti.
  - Harga maksimal.
  - Tombol Filter untuk membuka filter lanjutan (min. LT, min. LB, min. KT) dan tombol Cari.
  - Tombol Tersimpan dan Reset tetap dipertahankan.
- Baris hasil: jumlah listing dan urutan (Terbaru, Harga Terendah, Harga Tertinggi).
- Kartu properti ala Brighton dengan brand ASK:
  - Harga menonjol, tanggal pembaruan (`updatedAt`), label status/tipe.
  - Judul, lokasi, spesifikasi LT/LB/KT/KM.
  - Nama "Tim Amanah Selaras Karya" dan tombol WhatsApp kantor dengan pesan berisi judul properti.
  - Bookmark dan tautan detail tetap tersedia.
- Pagination, loading skeleton, error state, empty state, dan mode pratinjau data contoh tetap berfungsi.

## Non-Goals

- Tidak ada data agen per listing.
- Tidak ada peta, halaman lokasi populer, proyek unggulan, atau fitur portal lain di luar filter + kartu.
- Tidak mengubah REST API WordPress, skema data, atau halaman admin.
- Tidak mengganti palet warna/font ASK.

## Constraints

- Filter tetap memakai parameter URL dan endpoint `/wp-json/ask/v1/properties` yang sudah ada.
- WhatsApp memakai `settings.whatsappNumber` dari pengaturan bisnis.
- Semua kontrol minimal 44px dan tetap bisa dioperasikan keyboard.
- `PropertyCard` dipakai di beranda, katalog, dan detail properti; perubahan kartu berlaku di ketiganya.

## Approaches

1. **Adopsi penuh di katalog + kartu bersama (dipilih)** — filter katalog diubah ke pola Brighton dan `PropertyCard` ikut diubah. Diff paling kecil dan pengalaman listing konsisten di seluruh situs; beranda/detail ikut mendapat kartu baru.
2. **Kartu khusus katalog** — filter ikut Brighton, kartu Brighton dibuat varian terpisah. Beranda/detail tidak berubah, tetapi menambah duplikasi komponen.
3. **Filter saja + kartu ringan** — hanya filter yang diubah, kartu lama dipertahankan dengan tambahan CTA WhatsApp. Paling sedikit risiko visual, tetapi paling jauh dari pola Brighton.

Opsi 1 dipilih karena sesuai permintaan klien dan paling sedikit kode baru.

## Keputusan

- Hero editorial katalog dan strip category chip dihapus; diganti header portal ringkas.
- Lokasi memakai input teks dengan datalist saran (API sudah mendukung pencarian `LIKE`).
- Kartu menampilkan tanggal dari `updatedAt` yang diformat ke locale Indonesia.
- Tombol WhatsApp kartu memakai pesan: "Halo Amanah Selaras Karya, saya tertarik dengan properti {judul} ({slug}). Mohon informasi lebih lanjut."
- Bila `whatsappNumber` tidak tersedia, tombol WhatsApp tidak ditampilkan.

## Yang Dikerjakan Builder

- Ubah `frontend/app/routes/katalog.tsx` dan `frontend/app/components/property-card.tsx`.
- Teruskan `whatsappNumber` dari pengaturan ke ketiga pemakai `PropertyCard`: katalog, beranda, detail properti.
- Tambah helper format tanggal properti (dan test unit kecil bila helper baru ditambahkan).
- Verifikasi: `npm test`, `npm run typecheck`, cek halaman `/katalog`, beranda, dan detail properti di desktop + mobile, termasuk filter, reset, simpan, dan WhatsApp link.
