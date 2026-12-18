import { useState } from "react";
import {
  Form,
  Link,
  useLoaderData,
  useNavigation,
  useOutletContext,
  useRevalidator,
} from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Clock,
  Eye,
  Landmark,
  Search,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import type { Route } from "./+types/home";
import {
  fetchProperties,
  submitInquiry,
  type BusinessSettings,
} from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import { buildWhatsAppUrl } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";
import { Reveal } from "~/components/ui/reveal";
import { PropertyCard } from "~/components/property-card";
import {
  EmptyState,
  ErrorState,
  PropertyGridSkeleton,
} from "~/components/ui-states";

export function meta() {
  const title = "Amanah Selaras Karya | Broker & Jasa Properti Terpercaya";
  const desc =
    "Jasa jual, beli, sewa, dan perantara properti untuk rumah, tanah kavling, ruko, apartemen, dan properti komersial dengan transaksi transparan.";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:image", content: "/images/hero-villa.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

export async function loader() {
  const result = await fetchProperties({ per_page: "6", sort: "terbaru" });
  return { result };
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Pendampingan Legalitas",
    desc: "Bantuan koordinasi pengurusan SHM, AJB, dan balik nama sesuai ketentuan yang berlaku.",
    featured: true,
  },
  {
    icon: Landmark,
    title: "Bantuan Proses KPR",
    desc: "Pendampingan konsultasi dan pemberkasan KPR sesuai syarat bank rekanan.",
    featured: false,
  },
  {
    icon: Eye,
    title: "Informasi Transparan",
    desc: "Kondisi fisik properti dan ketentuan biaya disampaikan secara jujur sejak awal.",
    featured: false,
  },
  {
    icon: Clock,
    title: "Respons Cepat Survei",
    desc: "Penjadwalan survei lokasi dan fasilitasi negosiasi langsung dengan pemilik.",
    featured: false,
  },
];

export default function HomePage() {
  const { toast } = useToast();
  const { result } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const navigation = useNavigation();
  const revalidator = useRevalidator();

  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );
  const heroEyebrow =
    settings.siteContent?.heroEyebrow?.trim() ||
    "Amanah Selaras Karya • Broker Properti";
  const heroHeadline =
    settings.siteContent?.heroHeadline?.trim() ||
    "Temukan properti tepat dengan transaksi amanah";
  const heroSubtitle =
    settings.siteContent?.heroSubtitle?.trim() ||
    "Layanan jual, beli, sewa, dan perantara rumah tinggal, tanah kavling, ruko, apartemen, hingga properti komersial untuk keluarga maupun pelaku usaha.";
  const heroCtaPrimary =
    settings.siteContent?.heroCtaPrimary?.trim() || "Cari Properti";
  const heroCtaSecondary =
    settings.siteContent?.heroCtaSecondary?.trim() ||
    "Titip Jual / Sewa Properti";
  const heroImageUrl =
    settings.siteContent?.heroImageUrl?.trim() || "/images/hero-villa.jpg";
  const testimonials = settings.siteContent?.testimonials ?? [];

  const [visitState, setVisitState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    message?: string;
  }>({ status: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SurveiFormValues>({
    resolver: zodResolver(surveiSchema),
    defaultValues: { nama: "", whatsapp: "", catatan: "", website: "" },
  });

  const onVisitSubmit = async (values: SurveiFormValues) => {
    setVisitState({ status: "submitting" });
    const res = await submitInquiry({
      jenis: "survei",
      nama: values.nama,
      whatsapp: values.whatsapp,
      catatan: values.catatan,
      persetujuan: values.persetujuan,
      website: values.website,
    });
    if (res.error || !res.data?.ok) {
      const msg =
        res.error ||
        "Permintaan belum dapat dikirim. Silakan coba lagi atau hubungi via WhatsApp.";
      setVisitState({
        status: "error",
        message: msg,
      });
      toast(msg, "error");
      return;
    }
    setVisitState({ status: "success", message: res.data.message });
    toast("Permintaan kunjungan privat berhasil dikirim.", "success");
    reset();
  };

  const activeListingCount =
    result.data && !result.data.isDummy ? result.data.total : null;

  // Prioritize featuredPropertyId from Admin Content settings, then unggulan items.
  const featuredId = settings.siteContent?.featuredPropertyId?.trim() || "";
  const sortedHomeItems = result.data?.items
    ? [...result.data.items].sort((a, b) => {
        if (featuredId) {
          if (String(a.id) === featuredId) return -1;
          if (String(b.id) === featuredId) return 1;
        }
        if (a.unggulan !== b.unggulan) return a.unggulan ? -1 : 1;
        return 0;
      })
    : [];

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "Amanah Selaras Karya",
    description: heroSubtitle,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.whatsappNumber ? { telephone: `+${settings.whatsappNumber}` } : {}),
    ...(settings.address ? { address: settings.address } : {}),
    ...(settings.officeHours ? { openingHours: settings.officeHours } : {}),
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-xl bg-petrol px-6 py-12 text-canvas sm:px-10 lg:px-14 lg:py-20">
          <img
            src={heroImageUrl}
            alt="Ilustrasi hunian properti Amanah Selaras Karya"
            width={512}
            height={382}
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#132E38]/90 via-[#132E38]/65 to-[#132E38]/20"
          />
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-0.5 w-6 bg-crimson"
              />
              <p className="text-xs font-semibold uppercase tracking-widest text-seafoam-light">
                {heroEyebrow}
              </p>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-4 font-serif text-3xl font-medium leading-tight text-white sm:text-4xl lg:text-5xl"
            >
              {heroHeadline}
            </motion.h1>

            <p className="mt-4 text-sm leading-relaxed text-seafoam-light sm:text-base">
              {heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="primary" size="lg">
                <Link to="/katalog">{heroCtaPrimary}</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/70 bg-surface text-petrol hover:bg-seafoam-soft"
              >
                <Link to="/titip-jual">{heroCtaSecondary}</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Search Bar */}
        <Form
          action="/katalog"
          method="get"
          aria-label="Pencarian cepat properti"
          className="relative z-10 mx-auto -mt-8 max-w-5xl rounded-lg border border-seafoam/60 bg-surface p-4 shadow-md sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div>
              <label
                htmlFor="home-lokasi"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
              >
                Lokasi
              </label>
              <input
                id="home-lokasi"
                name="lokasi"
                type="text"
                placeholder="Kota atau kawasan"
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol placeholder:text-petrol-muted/80"
              />
            </div>

            <div>
              <label
                htmlFor="home-tipe"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
              >
                Tipe Properti
              </label>
              <select
                id="home-tipe"
                name="tipe"
                defaultValue=""
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
              >
                <option value="">Semua tipe</option>
                <option value="rumah_primary">Rumah Primary</option>
                <option value="rumah_secondary">Rumah Secondary</option>
                <option value="tanah_kavling">Tanah Kavling</option>
                <option value="ruko">Ruko</option>
                <option value="apartemen">Apartemen</option>
                <option value="komersial">Properti Komersial</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="home-harga"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
              >
                Harga Maksimal
              </label>
              <select
                id="home-harga"
                name="max_harga"
                defaultValue=""
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
              >
                <option value="">Semua rentang harga</option>
                <option value="1000000000">Sampai Rp 1 M</option>
                <option value="2500000000">Sampai Rp 2,5 M</option>
                <option value="5000000000">Sampai Rp 5 M</option>
                <option value="10000000000">Sampai Rp 10 M</option>
              </select>
            </div>

            <Button type="submit" variant="secondary" className="w-full">
              <Search aria-hidden="true" className="h-4 w-4" />
              Cari Properti
            </Button>
          </div>
        </Form>
        {/* Ringkasan Kepercayaan (matching FigCraft Frame 01, honest data only) */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
              Listing Aktif di Katalog
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-petrol">
              {activeListingCount !== null
                ? `${activeListingCount} Properti`
                : "Diperbarui Berkala"}
            </p>
            <p className="mt-1 text-xs text-petrol-muted">
              Tersinkron langsung dari database WordPress CMS.
            </p>
          </div>
          <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
              Cakupan Properti
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-petrol">
              B2C & B2B
            </p>
            <p className="mt-1 text-xs text-petrol-muted">
              Rumah tinggal, tanah kavling, ruko, apartemen, dan komersial.
            </p>
          </div>
          <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
              Prinsip Transaksi
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-crimson">
              Transparan
            </p>
            <p className="mt-1 text-xs text-petrol-muted">
              Informasi kondisi fisik jujur dan tanpa biaya tersembunyi.
            </p>
          </div>
        </div>
      </section>

      {/* Keunggulan Layanan */}
      <section
        aria-labelledby="heading-keunggulan"
        className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Keunggulan Layanan
          </p>
          <h2
            id="heading-keunggulan"
            className="mt-1 font-serif text-2xl font-medium text-petrol sm:text-3xl"
          >
            Pendampingan transaksi yang jelas dari awal hingga tuntas
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div
                  className={
                    item.featured
                      ? "h-full rounded-lg bg-petrol p-6 text-canvas transition-transform duration-200 hover:-translate-y-0.5"
                      : "h-full rounded-lg border border-seafoam/50 bg-surface p-6 text-petrol transition-transform duration-200 hover:-translate-y-0.5"
                  }
                >
                  <Icon
                    aria-hidden="true"
                    className={
                      item.featured
                        ? "h-5 w-5 text-seafoam-light"
                        : "h-5 w-5 text-crimson"
                    }
                  />
                  <h3
                    className={
                      item.featured
                        ? "mt-3 text-sm font-semibold text-white"
                        : "mt-3 text-sm font-semibold text-petrol"
                    }
                  >
                    {item.title}
                  </h3>
                  <p
                    className={
                      item.featured
                        ? "mt-1.5 text-xs leading-relaxed text-seafoam-light"
                        : "mt-1.5 text-xs leading-relaxed text-petrol-muted"
                    }
                  >
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Filosofi Kami (matching FigCraft Frame 01 Section 3) */}
      <section
        aria-labelledby="heading-filosofi"
        className="mt-16 bg-petrol py-14 text-canvas"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-seafoam-light">
              Filosofi Kami
            </p>
            <h2
              id="heading-filosofi"
              className="mt-2 font-serif text-2xl font-medium leading-snug text-white sm:text-3xl"
            >
              Menghubungkan pembeli dan pemilik aset dengan informasi yang jujur
              dan pendampingan penuh
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-seafoam-light">
              {settings.siteContent?.aboutIntro?.trim() ||
                "Amanah Selaras Karya mendampingi setiap tahap transaksi properti, mulai dari kurasi unit, penjadwalan survei lokasi, negosiasi langsung bersama pemilik, hingga koordinasi legalitas dan KPR sesuai ketentuan."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                variant="outline"
                className="border-white/70 bg-surface text-petrol hover:bg-seafoam-soft"
              >
                <Link to="/tentang-kami">Pelajari Tentang Kami</Link>
              </Button>
              <Button asChild variant="primary">
                <Link to="/artikel">Baca Panduan Properti</Link>
              </Button>
            </div>
          </div>
          <div className="rounded-lg border border-seafoam/30 bg-petrol-dark p-6 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-seafoam-light">
              Visi Layanan
            </p>
            <p className="mt-3 font-serif text-lg leading-relaxed text-white">
              &ldquo;
              {settings.siteContent?.vision?.trim() ||
                "Menjadi mitra perantara properti yang dipercaya melalui proses transaksi yang amanah, transparan, dan terstruktur."}
              &rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Listing Unggulan / Terbaru */}
      <section
        aria-labelledby="heading-listing"
        className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              Katalog Terbaru
            </p>
            <h2
              id="heading-listing"
              className="mt-1 font-serif text-2xl font-medium text-petrol sm:text-3xl"
            >
              Properti Unggulan & Terbaru
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/katalog">Lihat Semua Katalog</Link>
          </Button>
        </div>

        {isLoading ? (
          <PropertyGridSkeleton count={4} />
        ) : result.error ? (
          <ErrorState
            title="Daftar Properti Belum Dapat Dimuat"
            message={result.error}
            onRetry={() => revalidator.revalidate()}
          />
        ) : !result.data || result.data.items.length === 0 ? (
          <EmptyState
            title="Belum Ada Properti yang Ditayangkan"
            description="Listing properti yang telah diverifikasi tim Amanah Selaras Karya akan tampil di sini segera setelah dipublikasikan melalui WordPress CMS."
            actionLabel="Hubungi Tim Kami"
            onAction={() => {
              window.location.href = "/kontak";
            }}
          />
        ) : (
          <div className="space-y-4">
            {result.data.isDummy ? (
              <p
                role="note"
                className="rounded border border-seafoam/60 bg-seafoam-soft px-4 py-2.5 text-xs text-petrol"
              >
                <strong>Mode Pratinjau:</strong> Menampilkan data contoh
                sementara. Listing asli dari WordPress CMS akan menggantikan
                data ini secara otomatis begitu dipublikasikan.
              </p>
            ) : null}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sortedHomeItems.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.04}>
                  <PropertyCard property={item} />
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Area Testimoni Klien (matching FigCraft Frame 01, honest placeholder) */}
      <section
        aria-labelledby="heading-testimoni"
        className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-xl border border-seafoam/50 bg-surface p-7 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Testimoni Klien
          </p>
          <h2
            id="heading-testimoni"
            className="mt-1 font-serif text-2xl font-medium text-petrol sm:text-3xl"
          >
            Pengalaman Klien Bersama Amanah Selaras Karya
          </h2>
          {testimonials.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, idx) => (
                <blockquote
                  key={`${t.name}-${idx}`}
                  className="flex flex-col justify-between rounded-lg border border-seafoam/50 bg-canvas p-5"
                >
                  <p className="text-sm leading-relaxed text-petrol">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-4 border-t border-seafoam/30 pt-3">
                    <p className="text-xs font-semibold text-petrol">
                      {t.name}
                    </p>
                    {t.role ? (
                      <p className="text-[11px] text-petrol-muted">{t.role}</p>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-petrol-muted">
              Kami hanya menayangkan ulasan dari klien yang telah selesai
              bertransaksi dan memberikan izin publikasi. Ulasan terverifikasi
              akan ditampilkan di bagian ini setelah dipublikasikan melalui CMS.
            </p>
          )}
        </div>
      </section>

      {/* Jadwalkan Kunjungan Privat / Konsultasi (matching FigCraft Frame 01 Section 5) */}
      <section
        aria-labelledby="heading-kunjungan"
        className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-8 rounded-xl bg-petrol p-8 text-canvas lg:grid-cols-12 lg:p-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-seafoam-light">
                Jadwalkan Kunjungan Privat
              </p>
              <h2
                id="heading-kunjungan"
                className="mt-2 font-serif text-2xl font-medium text-white sm:text-3xl"
              >
                Ingin menjadwalkan survei lokasi atau menitipkan properti Anda?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-seafoam-light">
                Isi formulir singkat di samping agar tim kami segera menghubungi
                Anda untuk jadwal survei, konsultasi KPR/legalitas, atau diskusi
                pemasaran aset.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {waUrl ? (
                <Button asChild variant="primary" size="lg">
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    Hubungi via WhatsApp
                  </a>
                </Button>
              ) : (
                <Button asChild variant="primary" size="lg">
                  <Link to="/kontak">Hubungi Tim Kami</Link>
                </Button>
              )}
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/70 bg-surface text-petrol hover:bg-seafoam-soft"
              >
                <Link to="/titip-jual">Titip Jual / Sewa</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-surface p-6 text-petrol lg:col-span-6">
            {visitState.status === "success" ? (
              <div
                role="status"
                className="rounded border border-seafoam bg-seafoam-soft p-5 text-sm text-petrol"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                  Permintaan Kunjungan Terkirim
                </p>
                <p className="mt-1 text-xs text-petrol-muted">
                  {visitState.message}
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onVisitSubmit)}
                noValidate
                className="space-y-3"
              >
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register("website")}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="home-visit-nama"
                      className="mb-1 block text-xs font-semibold text-petrol-muted"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="home-visit-nama"
                      type="text"
                      {...register("nama")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    />
                    {errors.nama ? (
                      <p className="mt-1 text-xs text-crimson">
                        {errors.nama.message}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label
                      htmlFor="home-visit-wa"
                      className="mb-1 block text-xs font-semibold text-petrol-muted"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="home-visit-wa"
                      type="tel"
                      placeholder="0812xxxxxxxx"
                      {...register("whatsapp")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    />
                    {errors.whatsapp ? (
                      <p className="mt-1 text-xs text-crimson">
                        {errors.whatsapp.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="home-visit-catatan"
                    className="mb-1 block text-xs font-semibold text-petrol-muted"
                  >
                    Kebutuhan / Rencana Jadwal Survei (Opsional)
                  </label>
                  <textarea
                    id="home-visit-catatan"
                    rows={2}
                    {...register("catatan")}
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
                  />
                </div>

                <label className="flex items-start gap-2 text-xs text-petrol-muted">
                  <input
                    type="checkbox"
                    {...register("persetujuan")}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-petrol"
                  />
                  <span>{settings.privacyNotice}</span>
                </label>
                {errors.persetujuan ? (
                  <p className="text-xs text-crimson">
                    {errors.persetujuan.message}
                  </p>
                ) : null}

                {visitState.status === "error" ? (
                  <p role="alert" className="text-xs text-crimson">
                    {visitState.message}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  variant="primary"
                  disabled={visitState.status === "submitting"}
                  className="w-full"
                >
                  {visitState.status === "submitting"
                    ? "Mengirim..."
                    : "Kirim Permintaan Kunjungan"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
