import { Link, useOutletContext } from "react-router";
import {
  ArrowRight,
  Building2,
  Check,
  Home,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { BusinessSettings } from "~/lib/wp-api";

export function meta() {
  const title = "Tentang Kami | Amanah Selaras Karya";
  const desc =
    "Profil, visi, misi, dan keunggulan layanan Amanah Selaras Karya sebagai mitra jual, beli, sewa, dan perantara properti.";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:image", content: "/images/ask-house-cluster.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

const CORE_ADVANTAGES = [
  {
    number: "01",
    title: "Amanah, Transparan & Pendampingan Legalitas",
    description:
      "Kami mendampingi pembeli dan pemilik dalam koordinasi verifikasi SHM/HGB, penyusunan AJB bersama notaris PPAT rekanan, balik nama sertifikat, hingga proses KPR sesuai ketentuan yang berlaku.",
  },
  {
    number: "02",
    title: "Listing Terkurasi Tanpa Biaya Tersembunyi",
    description:
      "Informasi kondisi fisik properti disampaikan apa adanya. Ketentuan biaya, pajak transaksi (BPHTB/PPh), dan skema komisi dibuka sejak awal sebelum negosiasi.",
  },
  {
    number: "03",
    title: "Respon Cepat Survei & Negosiasi Langsung",
    description:
      "Penjadwalan survei lokasi fleksibel serta fasilitasi negosiasi langsung antara calon pembeli/penyewa dan pemilik aset secara jernih dan berimbang.",
  },
];

const TRANSACTION_STEPS = [
  {
    number: "01",
    title: "Konsultasi Kebutuhan",
    description:
      "Diskusikan lokasi, anggaran, peruntukan hunian atau usaha, maupun target pemasaran aset Anda.",
  },
  {
    number: "02",
    title: "Kurasi & Survei Lokasi",
    description:
      "Menyaring pilihan properti paling relevan lalu menjadwalkan kunjungan fisik langsung ke lokasi.",
  },
  {
    number: "03",
    title: "Negosiasi & Cek Dokumen",
    description:
      "Pertemuan terbuka bersama pemilik untuk kesepakatan harga sekaligus koordinasi pemeriksaan dokumen.",
  },
  {
    number: "04",
    title: "Akad, KPR & Balik Nama",
    description:
      "Pendampingan di notaris PPAT dan pemberkasan bank rekanan hingga serah terima tuntas.",
  },
];

const SERVICE_SCOPES = [
  "Rumah Primary",
  "Rumah Secondary",
  "Townhouse",
  "Apartemen",
  "Ruko & Komersial",
  "Tanah Kavling",
  "Titip Jual",
  "Titip Sewa",
];

export default function TentangKamiPage() {
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const aboutIntro =
    settings.siteContent?.aboutIntro?.trim() ||
    "PT Amanah Selaras Karya adalah perusahaan perantara dan konsultan properti untuk transaksi jual, beli, dan sewa rumah tinggal, kavling, ruko, apartemen, hingga properti komersial.";
  const vision =
    settings.siteContent?.vision?.trim() ||
    "Menjadi mitra perantara properti yang dipercaya melalui proses transaksi yang amanah, transparan, dan terstruktur.";
  const aboutImageUrl =
    settings.siteContent?.aboutImageUrl?.trim() ||
    "/images/ask-house-cluster.jpg";

  return (
    <div className="overflow-x-clip bg-canvas">
      {/* 1. Centered Editorial Hero + Architectural Window */}
      <section className="pb-10 pt-8 sm:pt-12">
        <div className="mx-auto mb-5 max-w-4xl px-4 text-center sm:px-6">
          <h1 className="text-balance leading-[1.06] text-ask-ink">
            <span className="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[64px]">
              Tentang Kami
            </span>
            <span className="block font-display text-2xl font-semibold tracking-tight sm:text-4xl lg:text-[42px]">
              Mitra Properti yang Menjunjung Amanah & Kejelasan
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ask-muted sm:text-[15px]">
            {aboutIntro}
          </p>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[32px] border border-[#EAE2DE] shadow-xl shadow-ask-ink/8">
            <div className="relative min-h-[300px] w-full sm:min-h-0 sm:aspect-[21/9]">
              <img
                src={aboutImageUrl}
                alt="Hunian residensial terkurasi PT Amanah Selaras Karya"
                width={1440}
                height={620}
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-ask-ink/85 via-ask-ink/25 to-transparent"
                aria-hidden="true"
              />
            </div>

            <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-4 text-white sm:inset-x-8 sm:bottom-7 sm:flex-row sm:items-end">
              <p className="max-w-lg text-xs leading-relaxed text-white/90 sm:text-sm">
                Menghubungkan keluarga pencari hunian, investor pribadi, maupun
                pelaku usaha dengan pilihan aset terkurasi serta pendampingan
                dokumen yang tertib.
              </p>

              <div className="flex shrink-0 items-center gap-2.5">
                <div className="rounded-2xl border border-white/25 bg-ask-ink/60 px-4 py-2.5 text-center">
                  <p className="font-display text-base font-bold sm:text-lg">
                    B2C & B2B
                  </p>
                  <p className="text-[11px] text-white/80">Segmen Klien</p>
                </div>
                <div className="rounded-2xl border border-white/25 bg-ask-ink/60 px-4 py-2.5 text-center">
                  <p className="font-display text-base font-bold sm:text-lg">
                    SHM & AJB
                  </p>
                  <p className="text-[11px] text-white/80">Pendampingan</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Visi & Misi */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[28px] bg-petrol-dark p-7 text-white sm:p-10 lg:col-span-5">
            <div className="space-y-3">
              <p className="font-editorial text-3xl text-seafoam">
                Visi Perusahaan
              </p>
              <h2 className="font-display text-2xl font-bold leading-snug sm:text-3xl">
                {vision}
              </h2>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-white/80">
              Menciptakan pengalaman transaksi properti yang jujur, tertata, dan
              menenangkan bagi pembeli, penyewa, maupun pemilik aset.
            </p>
          </div>

          <div className="space-y-6 rounded-[28px] border border-[#EAE2DE] bg-surface p-7 shadow-sm sm:p-10 lg:col-span-7">
            <div>
              <p className="font-editorial text-3xl text-crimson">Misi Kami</p>
              <h2 className="font-display text-2xl font-bold text-ask-ink sm:text-3xl">
                Tiga Komitmen Utama dalam Setiap Pendampingan
              </h2>
            </div>
            <ul className="space-y-4">
              {[
                "Menyajikan katalog properti dengan informasi kondisi fisik yang jujur dan harga penawaran terbuka.",
                "Memberikan pendampingan koordinasi legalitas (SHM, HGB, AJB, balik nama) dan bantuan proses KPR.",
                "Menjaga respon cepat untuk survei lokasi serta fasilitasi negosiasi langsung yang berimbang.",
              ].map((mission, idx) => (
                <li
                  key={mission}
                  className="flex items-start gap-4 rounded-2xl border border-[#F0E8E4] bg-canvas p-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-seafoam-soft text-xs font-bold tabular-nums text-petrol-dark">
                    0{idx + 1}
                  </span>
                  <p className="pt-1 text-sm leading-relaxed text-[#395059]">
                    {mission}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Three Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="leading-[1.08] text-ask-ink">
            <span className="block font-editorial text-4xl text-crimson sm:text-5xl">
              Standar Layanan
            </span>
            <span className="block font-display text-3xl font-bold sm:text-4xl">
              Tiga Pilar Keunggulan Kami
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CORE_ADVANTAGES.map((item) => (
            <div
              key={item.number}
              className="group flex flex-col justify-between rounded-[26px] border border-[#EAE2DE] bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06] sm:p-8"
            >
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-editorial text-4xl leading-none tabular-nums text-crimson">
                    {item.number}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-seafoam-soft text-petrol transition-colors group-hover:bg-ask-ink group-hover:text-white">
                    <Check aria-hidden="true" className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mb-2.5 font-display text-xl font-bold leading-snug text-ask-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ask-muted">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Deep-Teal 4-Step Workflow */}
      <section className="mx-auto max-w-7xl px-3 py-8 sm:px-6 lg:px-8 lg:py-14">
        <div className="relative overflow-hidden rounded-[32px] bg-petrol">
          <div className="absolute inset-0">
            <img
              src="/images/ask-townhouse.jpg"
              alt=""
              aria-hidden="true"
              width={1440}
              height={800}
              loading="lazy"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-petrol-dark/95 via-petrol/90 to-petrol-dark/88"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
            <div className="mx-auto mb-12 max-w-xl text-center text-white">
              <p className="mb-1 font-editorial text-4xl text-seafoam sm:text-5xl">
                Alur Pendampingan
              </p>
              <h2 className="font-display text-2xl font-bold leading-snug sm:text-4xl">
                Empat Langkah Mudah Transaksi Properti
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRANSACTION_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex min-h-[190px] flex-col justify-between rounded-[24px] border border-white/25 bg-petrol-dark/70 p-6 text-white"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tabular-nums">
                      Langkah {step.number}
                    </span>
                    <ShieldCheck aria-hidden="true" className="h-4 w-4 text-seafoam" />
                  </div>
                  <div>
                    <h3 className="mb-2 font-display text-lg font-bold leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-white/85">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Cakupan Layanan & Segmen Klien */}
      <section className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-editorial text-3xl text-petrol sm:text-4xl">
              Cakupan & Segmen Klien
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ask-ink sm:text-4xl">
              Melayani Kebutuhan Hunian Pribadi hingga Komersial
            </h2>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/katalog"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press"
            >
              <span>Jelajahi Katalog</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              to="/kontak"
              className="inline-flex min-h-12 items-center rounded-full border border-[#DDD4CF] bg-surface px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
            >
              Hubungi Tim Kami
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 rounded-[28px] border border-[#CFE4E2] bg-seafoam-soft p-7 sm:p-8 lg:col-span-5">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold text-petrol-dark">
                <MapPin aria-hidden="true" className="h-4 w-4 text-crimson" />
                <span>Kategori Aset & Jasa</span>
              </div>
              <h3 className="font-display text-xl font-bold leading-snug text-ask-ink sm:text-2xl">
                Jenis Properti yang Kami Tangani
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {SERVICE_SCOPES.map((scope) => (
                <span
                  key={scope}
                  className="rounded-full border border-[#D4E6E4] bg-surface px-3.5 py-2 text-xs font-semibold text-ask-ink"
                >
                  {scope}
                </span>
              ))}
            </div>

            <p className="text-xs leading-relaxed text-ask-muted">
              Punya kebutuhan pencarian atau pemasaran di area tertentu? Tim
              kami siap menjadwalkan konsultasi dan survei sesuai permintaan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
            <div className="flex flex-col justify-between gap-5 rounded-[28px] border border-[#EAE2DE] bg-surface p-7 shadow-sm">
              <div className="space-y-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0EF] text-crimson">
                  <Home aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="mb-1 font-editorial text-2xl leading-none text-petrol">
                    Pribadi & Keluarga
                  </p>
                  <h3 className="font-display text-xl font-bold text-ask-ink">
                    Hunian Nyaman & Siap Huni
                  </h3>
                </div>
                <ul className="space-y-2.5 text-xs text-ask-muted sm:text-sm">
                  <li className="flex items-start gap-2">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-petrol"
                    />
                    <span>Rumah primary, secondary, dan townhouse</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-petrol"
                    />
                    <span>Apartemen dan tanah kavling siap bangun</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-petrol"
                    />
                    <span>Pendampingan simulasi dan berkas KPR</span>
                  </li>
                </ul>
              </div>

              <Link
                to="/katalog"
                className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-bold uppercase tracking-wider text-petrol hover:text-crimson"
              >
                <span>Cari Hunian</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-[28px] border border-[#EAE2DE] bg-surface p-7 shadow-sm">
              <div className="space-y-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-seafoam-soft text-petrol">
                  <Building2 aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="mb-1 font-editorial text-2xl leading-none text-crimson">
                    Bisnis & Investor
                  </p>
                  <h3 className="font-display text-xl font-bold text-ask-ink">
                    Aset Komersial & Pemasaran
                  </h3>
                </div>
                <ul className="space-y-2.5 text-xs text-ask-muted sm:text-sm">
                  <li className="flex items-start gap-2">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-petrol"
                    />
                    <span>Ruko boulevard dan ruang usaha strategis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-petrol"
                    />
                    <span>Titip jual dan sewa dengan seleksi pembeli</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-petrol"
                    />
                    <span>Koordinasi cek legalitas SHM, HGB, dan AJB</span>
                  </li>
                </ul>
              </div>

              <Link
                to="/titip-jual"
                className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-bold uppercase tracking-wider text-petrol hover:text-crimson"
              >
                <span>Titip Jual Aset</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
