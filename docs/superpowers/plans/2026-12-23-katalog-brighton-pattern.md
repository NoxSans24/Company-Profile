# Katalog Properti Pola Brighton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah katalog properti ASK menjadi pola filter dan kartu listing Brighton.co.id tanpa meninggalkan identitas visual ASK.

**Architecture:** Halaman `katalog.tsx` memakai ulang loader dan parameter URL yang sudah ada, tetapi mengganti hero editorial dengan header portal ringkas, filter bar bergaya Brighton, dan hasil listing. `PropertyCard` bersama diubah menjadi kartu padat dengan CTA WhatsApp kantor dan dipakai konsisten di katalog, beranda, dan detail properti.

**Tech Stack:** React 19, React Router v7, TypeScript, Tailwind CSS v4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-23-katalog-brighton-pattern-design.md`

## Global Constraints

- Tidak mengubah REST API WordPress, skema data, atau halaman admin.
- Filter tetap memakai parameter URL yang sudah ada (`tujuan`, `lokasi`, `tipe`, `max_harga`, `min_lt`, `min_lb`, `min_kt`, `sort`, `page`) dan endpoint `/wp-json/ask/v1/properties`.
- WhatsApp memakai `settings.whatsappNumber`; pesan: `Halo Amanah Selaras Karya, saya tertarik dengan properti {judul} ({slug}). Mohon informasi lebih lanjut.`
- Palet dan font ASK dipertahankan; semua kontrol minimal 44px dan dapat dioperasikan keyboard.
- Tidak menambah dependency baru.

## Review Focus

- Properti dengan `updatedAt` kosong/tidak valid tidak boleh menampilkan `Invalid Date`; tanggal harus hilang tanpa error.
- Properti dengan `whatsappNumber` kosong tidak boleh menampilkan tautan WhatsApp kosong/rusak.
- Input lokasi berisi teks sebagian (mis. `Bintaro`) harus tetap terkirim bersama filter lain saat Cari ditekan, dan nilai input harus mencerminkan URL setelah navigasi/reset.
- Judul, lokasi, atau spesifikasi panjang di layar sempit tidak boleh meluber keluar kartu atau menutupi harga dan tombol WhatsApp.
- Kartu yang sama di beranda dan detail properti harus menerima `whatsappNumber`, tetap bisa di-bookmark, dan tautan detailnya tidak berubah.

---

### Task 1: Helper Tanggal dan Pesan WhatsApp Properti

**Files:**
- Modify: `frontend/app/lib/utils.ts`
- Test: `frontend/app/lib/__tests__/core.test.ts`

**Interfaces:**
- Consumes: `buildWhatsAppUrl(phone: string, message: string): string | null` yang sudah ada di `utils.ts`.
- Produces:
  - `formatPropertyDate(iso: string | null | undefined): string`
  - `buildPropertyInquiryUrl(phone: string, slug: string, title: string): string | null`

- [ ] **Step 1: Tulis test yang gagal di `core.test.ts`**

Tambahkan import `buildPropertyInquiryUrl` dan `formatPropertyDate`, lalu test:

```ts
describe("Property Card Helpers", () => {
  it("formats property dates in Indonesian locale and ignores invalid values", () => {
    expect(formatPropertyDate("2026-12-18T07:01:41+00:00")).toBe("18 Des 2026");
    expect(formatPropertyDate("")).toBe("");
    expect(formatPropertyDate("bukan-tanggal")).toBe("");
  });

  it("builds a WhatsApp inquiry link with property context", () => {
    const url = buildPropertyInquiryUrl(
      "+62 812-3456-7890",
      "townhouse-bintaro",
      "Townhouse Bintaro"
    );
    expect(url).toContain("https://wa.me/6281234567890?text=");
    expect(decodeURIComponent(url!.split("?text=")[1])).toBe(
      "Halo Amanah Selaras Karya, saya tertarik dengan properti Townhouse Bintaro (townhouse-bintaro). Mohon informasi lebih lanjut."
    );
    expect(buildPropertyInquiryUrl("", "townhouse-bintaro", "Townhouse Bintaro")).toBeNull();
  });
});
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm test -- --run app/lib/__tests__/core.test.ts` (di folder `frontend`)
Expected: FAIL karena `formatPropertyDate` / `buildPropertyInquiryUrl` belum ada.

- [ ] **Step 3: Implementasikan helper di `frontend/app/lib/utils.ts`**

```ts
export function formatPropertyDate(iso: string | null | undefined): string {
  // Implementasi: parsing Date, kembalikan "" bila kosong/invalid,
  // format id-ID day 2-digit + month short + year numeric dengan timeZone Asia/Jakarta.
}

export function buildPropertyInquiryUrl(
  phone: string,
  slug: string,
  title: string
): string | null {
  // Implementasi: pesan sesuai Global Constraints, delegasikan ke buildWhatsAppUrl.
}
```

- [ ] **Step 4: Jalankan test untuk memastikan lulus**

Run: `npm test -- --run app/lib/__tests__/core.test.ts`
Expected: PASS (seluruh test file, termasuk 2 test baru).

- [ ] **Step 5: Commit**

```bash
git add frontend/app/lib/utils.ts frontend/app/lib/__tests__/core.test.ts
git commit -m "feat: add property card date and WhatsApp helpers"
```

---

### Task 2: Kartu Properti Pola Brighton dengan CTA WhatsApp

**Files:**
- Modify: `frontend/app/components/property-card.tsx`
- Modify: `frontend/app/routes/katalog.tsx` (hanya meneruskan `whatsappNumber` di pemakaian `PropertyCard`)
- Modify: `frontend/app/routes/home.tsx:639`
- Modify: `frontend/app/routes/properti.$slug.tsx:1344`

**Interfaces:**
- Consumes: `formatPropertyDate`, `buildPropertyInquiryUrl` dari Task 1; `formatRupiah`, `propertyTypeLabel` dari `utils.ts`.
- Produces: `PropertyCardProps.whatsappNumber?: string`.

- [ ] **Step 1: Perbarui `PropertyCardProps` dan data turunan kartu**

Tambahkan `whatsappNumber?: string` di props. Turunkan:
- `cover`, `statusText` (`Dijual`/`Disewa`), `typeLabel`, `dateLabel = formatPropertyDate(property.updatedAt)`.
- `waUrl = whatsappNumber ? buildPropertyInquiryUrl(whatsappNumber, property.slug, property.title) : null`.
- Spesifikasi mencakup LT, LB, KT, dan KM (bila ada).

- [ ] **Step 2: Ganti markup kartu menjadi layout portal padat**

Pertahankan pembungkus `article`, animasi masuk, tombol bookmark, dan tautan detail. Susunan baru:
- Gambar `aspect-[16/10]` dengan badge tipe + status di kiri atas, bookmark di kanan atas.
- Harga tebal di atas, tanggal `dateLabel` kecil di kanan.
- Judul `line-clamp-2`, lokasi dengan ikon `MapPin` dan `truncate`.
- Baris spesifikasi ringkas (chip/teks dengan pemisah).
- Footer: `Tim Amanah Selaras Karya` di kiri; tombol WhatsApp kantor (min-h 44px, ikon `MessageCircle`) dan tombol panah detail di kanan.
- Bila `waUrl` null, tombol WhatsApp tidak dirender.

- [ ] **Step 3: Teruskan `whatsappNumber` di tiga pemakai**

Di `katalog.tsx`, `home.tsx`, dan `properti.$slug.tsx`, tambahkan `whatsappNumber={settings.whatsappNumber}` pada setiap `<PropertyCard ... />`. Ketiganya sudah memiliki `settings` dari outlet context.

- [ ] **Step 4: Verifikasi**

Run: `npm test` dan `npm run typecheck` di folder `frontend`.
Expected: semua test dan typecheck lulus; `npm run typecheck` tanpa error.

- [ ] **Step 5: Commit**

```bash
git add frontend/app/components/property-card.tsx frontend/app/routes/katalog.tsx frontend/app/routes/home.tsx "frontend/app/routes/properti.\$slug.tsx"
git commit -m "feat: restyle property card with Brighton-style listing details"
```

---

### Task 3: Halaman Katalog dengan Header dan Filter Pola Brighton

**Files:**
- Modify: `frontend/app/routes/katalog.tsx`

**Interfaces:**
- Consumes: `fetchProperties` (loader tetap), `PropertyCard` dengan prop `whatsappNumber` dari Task 2.
- Produces: UI katalog baru; parameter URL dan API tidak berubah.

- [ ] **Step 1: Tulis ulang bagian atas halaman**

Hapus hero melengkung, SVG lengkung, gambar showcase, dan strip `CATEGORY_CHIPS` beserta import ikon yang tak terpakai. Ganti dengan header ringkas:
- Breadcrumb `Beranda / Katalog Properti` (`Link` ke `/`).
- H1 `Katalog Properti Dijual & Disewa` dan deskripsi satu baris.
- Wadah filter putih dengan shadow di bawah header.

- [ ] **Step 2: Ganti filter bar menjadi pola Brighton**

Di dalam `<Form method="get" action="/katalog" key={...}>`:
- Tab status `Semua`, `Dijual`, `Disewa` tetap memakai `updateParam("tujuan", ...)`.
- Baris utama responsif: input `lokasi` (teks, `list="katalog-lokasi-options"`, placeholder `Masukkan lokasi atau kawasan`, `defaultValue={params.lokasi || ""}`) dengan `datalist` dari `filters.locations`; select `tipe`; select `max_harga`; tombol `Filter` (toggle `advancedOpen`); tombol submit `Cari`.
- Hidden input `tujuan` berisi `params.tujuan` agar status tidak hilang saat submit.
- Panel lanjutan tetap berisi `min_lt`, `min_lb`, `min_kt` (defaultValue dari params) tanpa tombol submit duplikat.
- Tombol `Tersimpan` dan `Reset` tetap di kanan atas.
- Select `tipe`, `max_harga`, dan input lokasi memakai `defaultValue` dan di-apply lewat tombol `Cari`; `key` pada Form memastikan nilai mengikuti URL setelah navigasi/reset.

- [ ] **Step 3: Rapikan baris hasil**

- Kiri: `Menampilkan {jumlah} dari {total} properti` (pertahankan varian lokasi terfilter).
- Kanan: select `Urutkan` tetap memakai `updateParam("sort", ...)`.
- Pertahankan skeleton, error, empty state, banner mode pratinjau, grid 3 kolom, pagination, dan CTA bawah.

- [ ] **Step 4: Verifikasi**

Run: `npm run typecheck` dan `npm test`.
Expected: lulus tanpa error.

- [ ] **Step 5: Commit**

```bash
git add frontend/app/routes/katalog.tsx
git commit -m "feat: restyle catalog filters and listing layout after Brighton pattern"
```

---

### Task 4: Verifikasi Akhir dan Cek Browser

**Files:**
- Tidak ada file baru.

- [ ] **Step 1: Jalankan pemeriksaan otomatis**

Run di `frontend`: `npm test`, `npm run typecheck`, `npm run build`.
Expected: semua lulus.

- [ ] **Step 2: Cek halaman di browser lokal**

Dengan dev server `http://localhost:5173`:
- `/katalog`: tampilan desktop + mobile, submit lokasi sebagian (`Bintaro`), kombinasi tipe + harga, buka filter lanjutan, urutkan, reset, simpan properti, cek tombol WA berisi judul properti dan nomor kantor.
- `/` dan `/properti/townhouse-tropis-modern-2-lantai-bintaro-jaya`: kartu baru tampil benar, bookmark dan tautan detail bekerja.
- Pastikan tidak ada horizontal overflow di lebar 375px dan tombol WA/arrow tidak terpotong.

- [ ] **Step 3: Perbaiki temuan dan jalankan ulang test yang relevan**

Jika ada temuan visual/tipe, perbaiki di file terkait lalu ulangi Step 1–2 sampai bersih.

- [ ] **Step 4: Commit perbaikan akhir (bila ada)**

```bash
git add -A
git commit -m "fix: polish catalog responsive layout and card interactions"
```
