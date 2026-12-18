# Product Requirements Document

## Amanah Selaras Karya Property Website

- **Status:** Draft untuk review produk dan klien
- **Tanggal:** 18 Desember 2026
- **Sumber:** Brief klien, papan Figma `properti`, `DESIGN.md`, dan laporan audit desain/Figma.
- **Platform:** Website responsif, publik; Figma juga memuat rancangan layar admin.

## 1. Ringkasan produk

Amanah Selaras Karya membutuhkan website yang membantu pembeli dan penyewa menemukan properti, memahami detailnya, lalu menghubungi agen untuk konsultasi atau survei. Pemilik rumah, tanah, ruko, apartemen, atau aset komersial juga perlu jalur yang jelas untuk menitipkan properti agar dipasarkan. Produk harus membangun kepercayaan lewat informasi yang transparan, kontak yang mudah, dan penjelasan pendampingan transaksi serta legalitas yang tidak menjanjikan hasil di luar kendali perusahaan.

Desain Figma mencakup 8 halaman publik untuk desktop dan mobile, 6 layar admin, serta 1 frame UI states. Halaman publik merupakan ruang lingkup inti dari brief. Layar admin adalah cakupan operasional pendukung yang terlihat pada desain dan perlu diputuskan prioritas rilisnya bersama klien.

## 2. Latar belakang dan masalah

Layanan perusahaan mencakup jual, beli, sewa, dan perantara properti untuk klien individu maupun bisnis. Tanpa katalog digital yang tertata dan informasi listing yang memadai, calon klien sulit membandingkan pilihan dan menilai kredibilitas agen. Pemilik aset juga belum memiliki jalur digital yang khusus untuk memulai proses pemasaran.

Website perlu menjembatani penemuan properti dengan komunikasi langsung melalui WhatsApp, konsultasi, atau penjadwalan survei. Kepercayaan dibangun dengan menyampaikan kondisi properti dan biaya secara jujur serta menjelaskan bantuan proses transaksi dan legalitas secara akurat.

## 3. Tujuan dan hasil yang diharapkan

### Tujuan

1. Menampilkan katalog properti jual/sewa yang mudah ditelusuri dan dibandingkan.
2. Meningkatkan kredibilitas melalui profil, proses layanan, informasi listing, FAQ, dan kontak yang jelas.
3. Menghasilkan permintaan berkualitas dari pembeli/penyewa serta pemilik properti.
4. Mengarahkan pengguna ke WhatsApp untuk konsultasi, survei, atau pembicaraan terkait properti.
5. Mendukung tim internal dalam memperbarui listing dan menindaklanjuti leads jika ruang lingkup admin disetujui.

### Ukuran keberhasilan

Nilai target perlu ditentukan setelah baseline dan kapasitas bisnis tersedia. Jangan mengisi target dengan angka rekaan.

- Jumlah klik WhatsApp dari beranda, listing, detail, dan halaman kontak.
- Jumlah permintaan survei atau konsultasi yang masuk.
- Jumlah pengajuan titip jual/sewa yang masuk.
- Persentase listing yang memiliki data minimum lengkap dan masih aktif.
- Rasio kunjungan katalog ke halaman detail, dan halaman detail ke kontak agen.
- Rasio pengguna yang berhasil menyelesaikan form tanpa error.

Untuk tiap metrik, tetapkan definisi event, sumber analitik, periode evaluasi, baseline, target, dan pemilik data sebelum peluncuran.

## 4. Pengguna dan kebutuhan

### Pembeli rumah pertama dan keluarga muda (B2C)

- Ingin mencari berdasarkan lokasi, tipe, dan rentang harga.
- Perlu melihat harga, kondisi, spesifikasi, dan informasi legalitas yang tersedia sebelum menghubungi agen.
- Membutuhkan bantuan proses, misalnya konsultasi KPR, serta cara menjadwalkan survei.

### Investor properti pribadi (B2C)

- Ingin meninjau beberapa listing, lokasi, harga, dan spesifikasi dengan cepat.
- Membutuhkan kontak agen untuk bertanya atau menilai peluang properti.

### Pemilik usaha (B2B)

- Mencari ruko, gudang, tanah, apartemen, atau properti komersial yang sesuai.
- Membutuhkan katalog dan spesifikasi yang memudahkan penyaringan awal.

### Pemilik aset yang ingin menjual atau menyewakan

- Ingin memahami layanan pemasaran, alur kerja, dan data yang dibutuhkan.
- Membutuhkan cara singkat untuk meminta konsultasi.

### Agen/admin internal (cakupan pendukung)

- Perlu menjaga listing tetap akurat dan memperbarui statusnya.
- Perlu menerima dan menindaklanjuti pesan titip jual/sewa, pertanyaan, dan permintaan survei.
- Detail peran pengguna dan cakupan dashboard masih perlu dikonfirmasi.

## 5. Prinsip produk dan batasan

- Informasi harga, kondisi, luas, lokasi, fasilitas, status, legalitas, statistik, dan testimoni harus bersumber dari data yang disetujui.
- Dilarang membuat statistik, testimoni, kontak, alamat, atau klaim respons layanan fiktif.
- Jangan menyatakan suatu properti memiliki dokumen atau fasilitas tertentu jika belum diverifikasi.
- Pendampingan legalitas/KPR adalah layanan bantuan proses sesuai kasus, bukan jaminan hasil atau pengganti nasihat profesional.
- Pengumpulan data calon klien harus dibatasi pada data yang diperlukan untuk menindaklanjuti permintaan.
- WhatsApp adalah kanal konversi utama menurut brief. Nomor resmi, pesan awal, dan jam respons perlu dikonfirmasi.

## 6. Ruang lingkup

### MVP publik, prioritas P0

- Beranda dengan pencarian cepat, listing unggulan/terbaru, keunggulan layanan, dan CTA untuk mencari atau menitipkan properti.
- Katalog properti dengan filter, hasil, pengurutan, dan kartu listing.
- Detail properti dengan galeri, spesifikasi, harga, lokasi, informasi kondisi yang disediakan, dan CTA kontak/survei.
- Halaman Titip Jual / Sewa dengan penjelasan alur dan formulir permintaan konsultasi.
- Halaman Tentang Kami, Kontak, dan FAQ.
- Tata letak responsif untuk desktop dan mobile.
- Loading, empty, error, validasi, konfirmasi berhasil, dan kegagalan pemulihan untuk alur yang relevan.
- Jalur WhatsApp yang mudah ditemukan dan memiliki konteks properti jika dibuka dari listing/detail.

### Cakupan pendukung yang tampak pada Figma

- Enam frame admin untuk operasi listing dan penanganan layanan/leads. Layar ini perlu dipetakan ke peran dan alur nyata sebelum dijadikan komitmen rilis.
- Frame UI states untuk menunjukkan kondisi tanpa data, proses pemuatan, dan kegagalan.

### P1 / keputusan prioritas

- Artikel/blog berisi edukasi membeli rumah, panduan KPR, atau informasi area. Brief menyebut bagian ini opsional.
- Peta dan informasi fasilitas sekitar pada detail properti, jika data dan sumber lokasinya tersedia.
- Statistik, testimoni, serta jumlah transaksi setelah tersedia data yang disetujui.

## 7. Sitemap dan halaman

| Halaman | Kebutuhan utama | Sumber desain Figma |
|---|---|---|
| Beranda | Ringkasan layanan, pencarian, listing unggulan/terbaru, CTA cari dan titip properti, bukti kepercayaan yang terverifikasi | `01 Beranda` dan versi mobile `03` |
| Katalog Properti | Listing jual/sewa, filter, pengurutan, jumlah hasil, kartu properti | `11 Katalog Properti` dan pasangan mobile dalam kelompok `17–22` |
| Detail Properti | Foto, harga, spesifikasi, kondisi, fasilitas/lokasi jika ada, hubungi agen/survei | `02 Detail Properti` dan versi mobile `04` |
| Titip Jual / Sewa | Penjelasan layanan, alur kerja, formulir permintaan pemilik aset | `12 Titip Jual` dan pasangan mobile dalam kelompok `17–22` |
| Tentang Kami | Profil, visi misi, keunggulan, pendekatan kerja | `13 Tentang Kami` dan pasangan mobile dalam kelompok `17–22` |
| Kontak | WhatsApp, email, alamat, jam operasional setelah dikonfirmasi | `14 Kontak Kami` dan pasangan mobile dalam kelompok `17–22` |
| FAQ | Pertanyaan alur transaksi, legalitas, KPR, survei | `15 FAQ` dan pasangan mobile dalam kelompok `17–22` |
| Artikel | Artikel terkelola, kategori, isi artikel | `16 Artikel` dan pasangan mobile dalam kelompok `17–22`; prioritas rilis dikonfirmasi |

Catatan: nomor dan nama frame mobile lainnya perlu dicocokkan langsung di Figma sebelum implementasi. Inventaris berdasarkan laporan audit menyebut total 8 pasangan halaman publik.

## 8. Alur utama

### Pembeli atau penyewa menemukan properti

1. Pengguna masuk ke beranda atau katalog.
2. Pengguna mengisi pencarian cepat atau filter katalog.
3. Sistem menampilkan hasil yang cocok, status listing, dan informasi ringkas.
4. Pengguna membuka detail dan meninjau galeri, harga, spesifikasi, serta kondisi.
5. Pengguna memilih hubungi agen via WhatsApp atau meminta jadwal survei.
6. Agen menerima pertanyaan dengan konteks listing yang relevan.

### Pemilik mengajukan titip jual/sewa

1. Pengguna membuka CTA Titip Jual / Sewa dari navigasi atau beranda.
2. Pengguna membaca manfaat, alur, dan data awal yang diperlukan.
3. Pengguna mengisi formulir dan menyetujui pemberian data untuk ditindaklanjuti.
4. Sistem mengonfirmasi permintaan terkirim atau memberi pesan error dan cara mencoba kembali.
5. Tim internal menghubungi pemilik melalui kanal yang diberikan.

### Permintaan survei

1. Pengguna memilih CTA survei pada detail properti.
2. Konteks properti diteruskan ke WhatsApp atau formulir sesuai keputusan produk.
3. Pengguna mengirim permintaan dan menerima arahan langkah selanjutnya.

## 9. Persyaratan fungsional dan penerimaan

### P0: Beranda

- Pengguna dapat memulai pencarian berdasarkan lokasi, tipe properti, dan rentang harga.
- CTA Cari Properti dan Titip Jual / Sewa terlihat tanpa harus mencari di footer.
- Listing unggulan/terbaru memuat atribut ringkas yang cukup untuk menentukan apakah pengguna membuka detail.
- Statistik dan testimoni hanya muncul apabila telah diverifikasi; jika belum, bagian tersebut disembunyikan atau memakai placeholder internal yang tidak tayang ke publik.

### P0: Katalog

- Pengguna dapat memfilter setidaknya berdasarkan lokasi, harga, dan tipe properti.
- Filter luas tanah/bangunan dan jumlah kamar disediakan ketika data listing mendukungnya.
- Pengguna dapat mengenali status jual/sewa, jumlah hasil, dan filter yang aktif.
- Pengguna dapat mengurutkan listing berdasarkan pilihan yang disepakati (misalnya terbaru atau harga).
- Ketika hasil kosong, sedang dimuat, atau gagal dimuat, halaman memberi penjelasan dan tindakan berikutnya.

### P0: Detail properti

- Detail memuat foto, harga, tipe, lokasi, spesifikasi, status, dan informasi kondisi yang tersedia.
- Bagian data yang tidak diketahui tidak diisi dengan asumsi; tampil sebagai tidak tersedia atau tidak ditampilkan.
- CTA Hubungi Agen via WhatsApp dan Jadwalkan Survei mudah ditemukan pada desktop maupun mobile.
- Peta, fasilitas sekitar, dan legalitas hanya ditampilkan bila datanya ada dan telah diverifikasi.

### P0: Titip Jual / Sewa

- Halaman menerangkan layanan dan langkah awal secara singkat.
- Form meminta data minimum yang disepakati: nama, nomor WhatsApp, lokasi, tipe properti, tujuan (jual/sewa), dan catatan opsional.
- Field wajib ditandai, validasi menjelaskan cara memperbaiki input, dan submit menampilkan status berhasil/gagal.
- Setelah pengajuan, pengguna mengetahui bahwa tim akan menindaklanjuti; jangan menjanjikan tenggat jika belum disepakati.

### P0: Tentang, Kontak, FAQ

- Pengguna dapat menemukan tiga halaman dari navigasi/footer.
- Kontak publik hanya menggunakan nomor, email, alamat, dan jam kerja yang telah dikonfirmasi.
- Jawaban FAQ akurat, ringkas, dan tidak memberi kepastian legal atau pembiayaan yang tidak berwenang dijanjikan.

### P0: Mobile dan aksesibilitas

- Fungsi inti tersedia pada frame mobile 390px dan tata letak tetap dapat digunakan pada lebar layar yang lebih kecil.
- Target sentuh minimal 44px, label form tetap terlihat, dan tidak ada konten penting yang hanya muncul saat hover.
- Teks, tombol, navigasi, dan state memiliki kontras yang dapat dibaca, fokus keyboard, dan nama aksesibel.
- Klaim WCAG AA harus diuji pada implementasi untuk seluruh pasangan warna dan state, bukan disimpulkan dari file desain saja.

### P0: Admin, jika termasuk rilis MVP

- Admin dapat membuat, mengubah, mengarsipkan, dan memperbarui status listing.
- Admin dapat melihat dan menindaklanjuti permintaan yang masuk.
- Akses dibatasi untuk staf yang berwenang; form publik tidak memberi akses ke data admin.
- Perubahan data penting dapat dilacak. Rincian status, role, audit log, dan notifikasi harus ditetapkan setelah alur operasi dikonfirmasi.

## 10. Data yang dibutuhkan

### Listing properti

ID, judul, deskripsi, status (tersedia/terjual/tersewa atau status yang disetujui), tujuan (jual/sewa), tipe, harga, lokasi, luas tanah, luas bangunan, jumlah kamar, foto, fasilitas, kondisi, data legalitas yang sudah diverifikasi, tanggal pembaruan, serta kontak agen terkait.

Field opsional harus benar-benar opsional. Sumber data dan penanggung jawab validasi tiap field ditetapkan sebelum listing tayang.

### Permintaan/lead

ID, waktu masuk, nama, nomor kontak, jenis permintaan, konteks properti bila relevan, catatan, status tindak lanjut, serta dasar/izin untuk menghubungi kembali. Lama penyimpanan, hak akses, dan kebijakan penghapusan masih perlu ditentukan.

## 11. Kebutuhan nonfungsional

- Responsif pada desktop dan mobile dengan pola visual dalam `DESIGN.md`.
- Halaman listing tetap menjelaskan state kosong dan kegagalan, bukan area kosong tanpa konteks.
- Formulir tidak kehilangan input saat validasi gagal.
- Halaman dan foto listing harus mempertimbangkan waktu muat dan ukuran aset.
- Data kontak/lead dan data listing yang tidak untuk publik harus dilindungi dari akses tidak sah.
- Implementasi menyediakan pencatatan event minimum untuk metrik keberhasilan, sesuai keputusan privasi dan analitik.

## 12. Di luar ruang lingkup saat ini

- Pembayaran, booking atau transaksi properti secara online.
- Tanda tangan kontrak digital, escrow, dan verifikasi dokumen otomatis.
- Kalkulator KPR atau rekomendasi finansial.
- Janji bahwa properti akan terjual/tersewa, kenaikan nilai investasi, atau persetujuan KPR.
- Integrasi CRM, portal listing pihak ketiga, atau notifikasi otomatis sebelum sistem dan pemilik proses dipilih.

## 13. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Listing usang atau informasinya tidak akurat | Tetapkan pemilik data, tanggal pembaruan, status, dan proses penonaktifan listing. |
| Klaim statistik/testimoni/legal tidak berdasar | Wajib verifikasi dan persetujuan sebelum konten tayang; ikuti aturan di `DESIGN.md`. |
| Lead masuk tetapi tidak tertangani | Sepakati pemilik inbox, cara tindak lanjut, status, dan jam layanan sebelum rilis. |
| Pengguna mengirim data terlalu banyak | Minimalkan field formulir dan jelaskan tujuan penggunaan data. |
| Cakupan admin membesar | Konfirmasi apakah 6 frame admin wajib MVP; prioritaskan hanya alur yang mendukung katalog dan follow-up. |
| Artikel menghambat rilis inti | Perlakukan sebagai P1 dan luncurkan setelah konten serta pengelola tersedia. |

## 14. Pertanyaan terbuka

1. Apa nomor WhatsApp resmi, email, alamat, dan jam operasional yang boleh ditampilkan?
2. Wilayah layanan awal apa saja yang harus tersedia sebagai filter dan halaman area?
3. Siapa yang menyediakan, memverifikasi, dan memperbarui data listing serta status ketersediaan?
4. Data mana yang selalu wajib tampil pada setiap listing, dan bagaimana memperlakukan field kosong?
5. Apakah WhatsApp menjadi satu-satunya kanal pengiriman lead atau formulir juga perlu menyimpan lead ke dashboard/email?
6. Apakah enam frame admin masuk MVP? Siapa penggunanya dan apa role/izin yang dibutuhkan?
7. Bagaimana status lead dan survei bergerak dari masuk hingga selesai? Siapa pemilik tindak lanjut dan target respons yang realistis?
8. Apakah artikel/blog masuk rilis pertama, dan siapa yang membuat serta memperbarui konten?
9. Apakah testimoni dan angka statistik asli tersedia untuk dipublikasikan?
10. Apakah peta, fasilitas sekitar, dan data legalitas tersedia dengan sumber yang dapat dipercaya?
11. Apa kebijakan persetujuan, retensi, dan penghapusan data calon klien?
12. Target metrik, baseline, dan alat analitik apa yang disetujui?

## 15. Kriteria siap rilis

- Semua P0 yang disetujui telah berjalan pada desktop dan mobile.
- Konten kontak, listing, klaim, dan legalitas telah diverifikasi pemilik bisnis.
- Alur WhatsApp, survei, dan formulir titip properti telah dicoba dari awal sampai konfirmasi.
- Loading, empty, error, dan validasi telah ditinjau pada katalog serta formulir.
- Navigasi keyboard, fokus, keterbacaan, dan kontras telah diperiksa pada implementasi.
- Ada pemilik operasional yang bertanggung jawab memperbarui listing dan merespons lead.
- Metrik dan kebijakan data yang dipilih telah didokumentasikan.

## 16. Handoff

Dokumen produk ini cukup untuk menyepakati MVP dan mengestimasi implementasi awal, tetapi beberapa keputusan bisnis masih terbuka, terutama kontak resmi, kepemilikan data, cakupan admin, dan proses tindak lanjut lead. Konfirmasi pertanyaan terbuka tersebut sebelum mengunci alur operasional dan kontrak data.
