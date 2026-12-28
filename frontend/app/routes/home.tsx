import { useEffect, useState } from "react";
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
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Home,
  KeyRound,
  Landmark,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Quote,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { Route } from "./+types/home";
import {
  fetchArticles,
  fetchProperties,
  submitInquiry,
  type BusinessSettings,
} from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import {
  buildWhatsAppUrl,
  formatDateSafe,
  propertyTypeLabel,
  safeJsonLd,
} from "~/lib/utils";
import { useToast } from "~/components/ui/toast";
import { PropertyCard } from "~/components/property-card";
import { SlidingTabs } from "~/components/sliding-tabs";
import { StackedApproachDeck } from "~/components/stacked-approach-deck";
import { useSavedProperties } from "~/components/saved-properties";
import {
  EmptyState,
  ErrorState,
  PropertyGridSkeleton,
} from "~/components/ui-states";

export const links: Route.LinksFunction = () => [
  { rel: "preload", as: "image", href: "/images/ask-hero.jpg" },
];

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
    { property: "og:image", content: "/images/ask-hero.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

export async function loader() {
  const [result, articlesRes] = await Promise.all([
    fetchProperties({ per_page: "24", sort: "terbaru" }),
    fetchArticles(),
  ]);
  return { result, articles: articlesRes.items.slice(0, 3) };
}

type HomeTab = "semua" | "jual" | "sewa" | "komersial";

const APPROACH_CARDS = [
  {
    id: "approach-1",
    tag: "01 · Kurasi Unit",
    title: "Opsi Fleksibel & Terkurasi",
    description:
      "Pilihan hunian primary, secondary, ruko, dan kavling yang disaring sesuai kebutuhan serta anggaran Anda.",
    image: "/images/ask-house-cluster.jpg",
    to: "/katalog",
  },
  {
    id: "approach-2",
    tag: "02 · Transparansi",
    title: "Transaksi Amanah & Transparan",
    description:
      "Rincian kondisi fisik bangunan, ketentuan biaya, dan status sertifikat SHM/HGB disampaikan jujur sejak survei pertama.",
    image: "/images/ask-townhouse.jpg",
    to: "/tentang-kami",
  },
  {
    id: "approach-3",
    tag: "03 · Legalitas & KPR",
    title: "Pendampingan Penuh hingga Akad",
    description:
      "Koordinasi pengecekan dokumen bersama notaris PPAT rekanan untuk SHM, AJB, balik nama, hingga proses KPR.",
    image: "/images/ask-apartment.jpg",
    to: "/kontak",
  },
  {
    id: "approach-4",
    tag: "04 · Survei Privat",
    title: "Jadwal Survei Fleksibel & Gratis",
    description:
      "Kunjungan langsung ke lokasi properti bersama penasihat kami untuk menilai kondisi bangunan, akses, dan lingkungan tanpa biaya.",
    image: "/images/ask-hero.jpg",
    to: "/kontak",
  },
  {
    id: "approach-5",
    tag: "05 · Titip Jual & Komersial",
    title: "Pemasaran Aset & Properti Usaha",
    description:
      "Bantu pemilik memasarkan hunian, ruko, atau kavling lebih terarah dengan verifikasi unit dan seleksi calon pembeli serius.",
    image: "/images/ask-ruko.jpg",
    to: "/titip-jual",
  },
];

const SERVICE_ROWS = [
  {
    number: "01",
    title: "Hunian Primary & Secondary",
    description:
      "Pilihan rumah tinggal keluarga, cluster baru, dan hunian siap huni di kawasan berkembang dengan legalitas yang jelas.",
    cta: "Jelajahi Hunian",
    to: "/katalog?tipe=rumah_primary",
    image: "/images/ask-house-cluster.jpg",
  },
  {
    number: "02",
    title: "Properti Komersial & Sewa",
    description:
      "Ruko boulevard, apartemen pusat kota, dan tanah kavling strategis untuk kebutuhan bisnis (B2B) maupun investasi sewa.",
    cta: "Lihat Komersial",
    to: "/katalog?tipe=ruko",
    image: "/images/ask-ruko.jpg",
  },
  {
    number: "03",
    title: "Pendampingan Legalitas & KPR",
    description:
      "Bantuan koordinasi pengecekan SHM/HGB, penyusunan AJB, balik nama sertifikat, serta panduan pemberkasan KPR bank rekanan.",
    cta: "Konsultasi Sekarang",
    to: "/kontak",
    image: "/images/ask-kavling.jpg",
  },
  {
    number: "04",
    title: "Titip Jual & Pemasaran Aset",
    description:
      "Bantu pemilik properti menjual atau menyewakan aset lebih terarah dengan penyajian rapi dan seleksi calon pembeli serius.",
    cta: "Titip Jual Properti",
    to: "/titip-jual",
    image: "/images/ask-townhouse.jpg",
  },
];

const STORY_BACKDROPS = [
  "/images/ask-apartment.jpg",
  "/images/ask-ruko.jpg",
  "/images/ask-townhouse.jpg",
];

export default function HomePage() {
  const { toast } = useToast();
  const { result, articles } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const { isSaved, toggleSave } = useSavedProperties();

  const [activeTab, setActiveTab] = useState<HomeTab>("semua");
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyDir, setStoryDir] = useState<1 | -1>(1);
  const [storyPaused, setStoryPaused] = useState(false);
  const [storyManuallyPaused, setStoryManuallyPaused] = useState(false);
  const [visitState, setVisitState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    message?: string;
    waLink?: string | null;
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

  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  const customHeadline = settings.siteContent?.heroHeadline?.trim();
  const heroSubtitle =
    settings.siteContent?.heroSubtitle?.trim() ||
    "Jual, beli, sewa, dan perantara properti terkurasi dengan pendampingan SHM, AJB, balik nama, hingga KPR secara amanah dan transparan.";
  const heroImageUrl =
    settings.siteContent?.heroImageUrl?.trim() || "/images/ask-hero.jpg";
  const testimonials = settings.siteContent?.testimonials ?? [];
  const testimonialCount = testimonials.length;
  useEffect(() => {
    if (testimonialCount < 2 || storyPaused || storyManuallyPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setStoryDir(1);
      setStoryIdx((prev) => (prev + 1) % testimonialCount);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonialCount, storyPaused, storyManuallyPaused]);
  const availableLocations = result.data?.availableFilters.locations ?? [];
  const availableTypes =
    result.data?.availableFilters.types &&
    result.data.availableFilters.types.length > 0
      ? result.data.availableFilters.types
      : [
          "rumah_primary",
          "rumah_secondary",
          "tanah_kavling",
          "ruko",
          "apartemen",
          "komersial",
        ];

  const activeListingCount =
    result.data && !result.data.isDummy ? result.data.total : null;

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

  const displayedListings = sortedHomeItems
    .filter((item) => {
      if (activeTab === "jual") return item.tujuan === "jual";
      if (activeTab === "sewa") return item.tujuan === "sewa";
      if (activeTab === "komersial") {
        return (
          item.tipe === "ruko" ||
          item.tipe === "tanah_kavling" ||
          item.tipe === "komersial"
        );
      }
      return true;
    })
    .slice(0, 6);

  const selectStory = (idx: number) => {
    if (idx === storyIdx) return;
    setStoryDir(idx > storyIdx ? 1 : -1);
    setStoryIdx(idx);
  };

  const onVisitSubmit = async (values: SurveiFormValues) => {
    setVisitState({ status: "submitting" });
    const waLink = buildWhatsAppUrl(
      settings.whatsappNumber,
      `Halo Amanah Selaras Karya, saya ${values.nama} (${values.whatsapp}) ingin menjadwalkan kunjungan privat.${values.catatan?.trim() ? ` Catatan: ${values.catatan.trim()}` : ""}`
    );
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
      setVisitState({ status: "error", message: msg, waLink });
      toast(msg, "error");
      return;
    }
    setVisitState({ status: "success", message: res.data.message });
    toast("Permintaan kunjungan privat berhasil dikirim.", "success");
    reset();
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "PT Amanah Selaras Karya",
    description: heroSubtitle,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.whatsappNumber
      ? { telephone: `+${settings.whatsappNumber}` }
      : {}),
    ...(settings.address ? { address: settings.address } : {}),
    ...(settings.officeHours ? { openingHours: settings.officeHours } : {}),
  };

  const activeStory = testimonials[storyIdx] ?? testimonials[0];
  const testimonialBackdrops = testimonials.map(
    (t, i) =>
      t.propertyImageUrl?.trim() ||
      STORY_BACKDROPS[i % STORY_BACKDROPS.length]
  );
  const activePropertyLabel = [
    activeStory?.propertyLabel?.trim(),
    activeStory?.propertyTitle?.trim(),
  ]
    .filter(Boolean)
    .join(" · ");
  const carouselSlots =
    testimonials.length >= 3
      ? [-1, 0, 1].map((offset) => {
          const idx =
            (storyIdx + offset + testimonials.length) % testimonials.length;
          return { item: testimonials[idx], idx, isCenter: offset === 0 };
        })
      : testimonials.map((item, idx) => ({
          item,
          idx,
          isCenter: idx === storyIdx,
        }));

  return (
    <div className="overflow-x-clip bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
      />

      {/* 1. Editorial Hero + Concave Arched Architectural Window + Floating Search Card */}
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="mx-auto mb-5 max-w-4xl px-4 text-center sm:mb-6 sm:px-6">
          <h1 className="mx-auto max-w-3xl text-balance font-display text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-ask-ink sm:text-5xl lg:text-[56px]">
            {customHeadline || (
              <>
                <span className="font-editorial font-medium text-petrol">
                  Temukan Properti
                </span>{" "}
                yang Selaras dengan Masa Depan Anda
              </>
            )}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ask-muted sm:text-[15px]">
            {heroSubtitle}
          </p>
        </div>

        {/* Full-Width Organic Curved Architectural Window */}
        <div className="relative mt-2 w-full sm:mt-4">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 sm:h-36 lg:h-44"
            style={{
              background:
                "linear-gradient(to bottom, #FFF7F5 0%, rgba(255, 247, 245, 0.82) 22%, rgba(255, 247, 245, 0.28) 58%, rgba(255, 247, 245, 0) 100%)",
            }}
            aria-hidden="true"
          />

          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-px left-0 z-10 h-16 w-full sm:h-24 lg:h-28"
            aria-hidden="true"
          >
            <path
              d="M0,0 L1440,0 L1440,34 C1180,118 880,104 720,86 C540,66 260,112 0,46 Z"
              fill="#FFF7F5"
              fillOpacity="0.45"
            />
            <path
              d="M0,0 L1440,0 L1440,22 C1160,96 890,72 720,58 C520,42 260,92 0,28 Z"
              fill="#FFF7F5"
            />
          </svg>

          {/* Circular Brand Crest */}
          <div className="pointer-events-none relative z-20 -mb-10 flex justify-center sm:-mb-12">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#EAE1DD] bg-canvas p-3.5 shadow-lg shadow-ask-ink/10 sm:h-24 sm:w-24">
              <img
                src="/images/logo-ask-icon.png"
                alt=""
                aria-hidden="true"
                width={56}
                height={56}
                className="h-11 w-11 object-contain sm:h-12 sm:w-12"
              />
            </div>
          </div>

          <div className="relative h-[430px] w-full overflow-hidden sm:h-[520px] lg:h-[580px]">
            <img
              src={heroImageUrl}
              alt="Hunian modern tropis PT Amanah Selaras Karya"
              width={1600}
              height={900}
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-ask-ink/10 via-transparent to-ask-ink/40"
              aria-hidden="true"
            />
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 sm:h-32"
            style={{
              background:
                "linear-gradient(to top, #FFF7F5 0%, rgba(255, 247, 245, 0.55) 36%, rgba(255, 247, 245, 0) 100%)",
            }}
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 1440 110"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-px left-0 z-10 h-14 w-full sm:h-20 lg:h-24"
            aria-hidden="true"
          >
            <path
              d="M0,110 L1440,110 L1440,62 C1120,4 820,44 720,48 C560,54 280,10 0,68 Z"
              fill="#FFF7F5"
              fillOpacity="0.45"
            />
            <path
              d="M0,110 L1440,110 L1440,80 C1140,26 860,64 720,66 C560,68 280,30 0,82 Z"
              fill="#FFF7F5"
            />
          </svg>

          {/* Floating White 2x2 Quick Search Card */}
          <div className="relative z-20 mx-auto -mt-32 max-w-2xl px-4 sm:-mt-40">
            <Form
              action="/katalog"
              method="get"
              aria-label="Pencarian cepat properti"
              className="space-y-4 rounded-[24px] border border-[#EAE2DE] bg-surface p-4 shadow-2xl shadow-ask-ink/12 sm:p-6"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="home-lokasi"
                    className="mb-1.5 block text-xs font-semibold text-ask-ink"
                  >
                    Lokasi
                  </label>
                  <div className="relative">
                    <MapPin
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol"
                    />
                    {availableLocations.length > 0 ? (
                      <select
                        id="home-lokasi"
                        name="lokasi"
                        defaultValue=""
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-10 text-sm text-ask-ink focus:border-petrol"
                      >
                        <option value="">Semua Area Layanan</option>
                        {availableLocations.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="home-lokasi"
                        name="lokasi"
                        type="text"
                        placeholder="Kota atau kawasan"
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="home-tipe"
                    className="mb-1.5 block text-xs font-semibold text-ask-ink"
                  >
                    Tipe Properti
                  </label>
                  <div className="relative">
                    <Building2
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol"
                    />
                    <select
                      id="home-tipe"
                      name="tipe"
                      defaultValue=""
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-10 text-sm text-ask-ink focus:border-petrol"
                    >
                      <option value="">Semua Tipe</option>
                      {availableTypes.map((code) => (
                        <option key={code} value={code}>
                          {propertyTypeLabel(code)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="home-tujuan"
                    className="mb-1.5 block text-xs font-semibold text-ask-ink"
                  >
                    Transaksi
                  </label>
                  <select
                    id="home-tujuan"
                    name="tujuan"
                    defaultValue=""
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol"
                  >
                    <option value="">Beli & Sewa</option>
                    <option value="jual">Dijual (Beli)</option>
                    <option value="sewa">Disewa</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="home-harga"
                    className="mb-1.5 block text-xs font-semibold text-ask-ink"
                  >
                    Harga Maksimal
                  </label>
                  <select
                    id="home-harga"
                    name="max_harga"
                    defaultValue=""
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol"
                  >
                    <option value="">Semua Harga</option>
                    <option value="1000000000">Sampai Rp 1 M</option>
                    <option value="2500000000">Sampai Rp 2,5 M</option>
                    <option value="5000000000">Sampai Rp 5 M</option>
                    <option value="10000000000">Sampai Rp 10 M</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press"
              >
                <Search aria-hidden="true" className="h-4 w-4" />
                <span>
                  {settings.siteContent?.heroCtaPrimary?.trim() ||
                    "Cari Properti"}
                </span>
              </button>
            </Form>
          </div>
        </div>
      </section>

      {/* 2. Pendekatan Amanah Selaras + Interactive Stacked Deck */}
      <section
        aria-labelledby="heading-pendekatan"
        className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16"
      >
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2
            id="heading-pendekatan"
            className="mb-4 font-display text-3xl font-semibold text-ask-ink sm:text-4xl lg:text-5xl"
          >
            Pendekatan{" "}
            <span className="font-editorial text-4xl text-crimson sm:text-5xl lg:text-6xl">
              Amanah
            </span>{" "}
            Selaras
          </h2>
          <p className="text-base font-medium leading-relaxed text-ask-ink sm:text-lg">
            Kami mengkurasi rumah tinggal, ruko, apartemen, dan lahan pilihan{" "}
            <span className="text-ask-muted">
              dengan rincian jujur, legalitas terverifikasi, dan layanan
              responsif.
            </span>
          </p>
        </div>

        <StackedApproachDeck cards={APPROACH_CARDS} />
      </section>

      {/* 3. Temukan Pilihan Properti + Sliding Tabs */}
      <section
        aria-labelledby="heading-listing"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="mb-9 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 id="heading-listing" className="leading-[1.08] text-ask-ink">
              <span className="block font-editorial text-4xl text-petrol sm:text-5xl">
                Temukan Pilihan
              </span>
              <span className="block font-display text-3xl font-bold sm:text-4xl">
                Properti yang Tepat untuk Anda
              </span>
            </h2>
          </div>

          <div className="no-scrollbar flex max-w-full items-center overflow-x-auto pb-1">
            <SlidingTabs<HomeTab>
              ariaLabel="Filter properti unggulan"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { id: "semua", label: "Semua" },
                { id: "jual", label: "Dijual" },
                { id: "sewa", label: "Disewa" },
                { id: "komersial", label: "Ruko & Tanah" },
              ]}
            />
          </div>
        </div>

        {isLoading ? (
          <PropertyGridSkeleton count={6} />
        ) : result.error ? (
          <ErrorState
            title="Daftar Properti Belum Dapat Dimuat"
            message={result.error}
            onRetry={() => revalidator.revalidate()}
          />
        ) : displayedListings.length === 0 ? (
          <EmptyState
            title="Belum Ada Properti di Kategori Ini"
            description="Coba pilih tab kategori lain atau jelajahi seluruh katalog untuk melihat unit yang tersedia."
            actionLabel="Tampilkan Semua"
            onAction={() => setActiveTab("semua")}
          />
        ) : (
          <div className="space-y-5">
            {result.data?.isDummy ? (
              <p
                role="note"
                className="rounded-2xl border border-[#CFE4E2] bg-seafoam-soft px-4 py-3 text-xs text-petrol-dark"
              >
                <strong>Mode Pratinjau:</strong> Menampilkan data contoh
                sementara. Listing asli dari WordPress CMS akan menggantikan
                daftar ini secara otomatis begitu dipublikasikan.
              </p>
            ) : null}

            <div
              key={activeTab}
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {displayedListings.map((property, idx) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  saved={isSaved(property.slug)}
                  onToggleSave={toggleSave}
                  staggerIndex={idx}
                  whatsappNumber={settings.whatsappNumber}
                />
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            to="/katalog"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-petrol px-7 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson ask-press"
          >
            <span>Lihat Semua Katalog Properti</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4. Deep-Teal Architectural Advantage Section (honest CMS data, zero fabricated stats) */}
      <section
        aria-labelledby="heading-keunggulan"
        className="mx-auto max-w-7xl px-3 py-10 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="relative overflow-hidden rounded-[28px] bg-petrol">
          <div className="absolute inset-0">
            <img
              src="/images/ask-house-cluster.jpg"
              alt=""
              aria-hidden="true"
              width={1440}
              height={960}
              loading="lazy"
              className="h-full w-full object-cover object-bottom"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-petrol-dark via-petrol/94 to-petrol/30"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 px-4 pb-20 pt-10 sm:px-10 sm:pb-56 sm:pt-16 lg:px-14 lg:pb-64">
            <div className="mx-auto mb-8 max-w-xl text-center text-white sm:mb-12">
              <h2 id="heading-keunggulan" className="leading-[1.08]">
                <span className="block font-editorial text-3xl text-seafoam sm:text-5xl">
                  Dirancang untuk
                </span>
                <span className="mt-0.5 block font-display text-2xl font-bold sm:text-4xl">
                  Setiap Langkah Properti Anda
                </span>
              </h2>
              <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-white/85 sm:text-sm">
                Dari memilih lokasi terbaik hingga tanda tangan akad, kami
                menjaga setiap tahapan tetap jelas dan terukur.
              </p>
            </div>

            <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {/* Honest CMS Metric Tile */}
              <div className="order-1 flex min-h-[104px] flex-col items-center justify-center rounded-[20px] border border-white/25 bg-petrol-dark/70 p-4 text-center text-white sm:order-none sm:min-h-[168px] sm:p-6">
                <p className="font-display text-2xl font-bold tabular-nums sm:text-4xl">
                  {activeListingCount !== null ? `${activeListingCount}` : "Live"}
                </p>
                <p className="mt-1 text-xs leading-tight text-white/85">
                  {activeListingCount !== null
                    ? "Listing Aktif di Katalog"
                    : "Katalog Terkelola CMS"}
                </p>
              </div>

              <div className="order-3 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EF] text-crimson sm:h-10 sm:w-10">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="mt-3">
                  <h3 className="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">
                    Legalitas Bersih
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ask-muted">
                    Koordinasi cek SHM, HGB, dan AJB resmi bersama notaris PPAT
                    rekanan.
                  </p>
                </div>
              </div>

              <div className="hidden lg:block" aria-hidden="true" />

              <div className="order-4 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-seafoam-soft text-petrol sm:h-10 sm:w-10">
                  <Landmark aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="mt-3">
                  <h3 className="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">
                    Bantuan Proses KPR
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ask-muted">
                    Pendampingan pemberkasan dan konsultasi opsi bank rekanan.
                  </p>
                </div>
              </div>

              <div className="order-5 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-seafoam-soft text-petrol sm:h-10 sm:w-10">
                  <KeyRound aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="mt-3">
                  <h3 className="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">
                    Harga Jujur & Terbuka
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ask-muted">
                    Tanpa biaya tersembunyi; pajak dan ketentuan komisi dibuka
                    di awal.
                  </p>
                </div>
              </div>

              <div className="hidden lg:block" aria-hidden="true" />

              <div className="order-6 flex min-h-[136px] flex-col justify-between rounded-[20px] bg-surface p-4 shadow-lg shadow-ask-ink/10 sm:order-none sm:min-h-[168px] sm:p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EF] text-crimson sm:h-10 sm:w-10">
                  <Clock aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="mt-3">
                  <h3 className="font-display text-sm font-bold leading-snug text-ask-ink sm:text-base">
                    Respon Cepat Survei
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ask-muted">
                    Penjadwalan survei lokasi fleksibel dan negosiasi langsung
                    dengan pemilik.
                  </p>
                </div>
              </div>

              {/* Honest Scope Tile */}
              <div className="order-2 flex min-h-[104px] flex-col items-center justify-center rounded-[20px] border border-white/25 bg-petrol-dark/70 p-4 text-center text-white sm:order-none sm:min-h-[168px] sm:p-6">
                <p className="font-display text-lg font-bold sm:text-4xl">
                  B2C & B2B
                </p>
                <p className="mt-1 text-xs leading-tight text-white/85">
                  Hunian Keluarga hingga Aset Komersial
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Semua Layanan: Interactive Numbered Rows with Expanding Photo */}
      <section
        aria-labelledby="heading-layanan"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-10 max-w-xl">
          <h2 id="heading-layanan" className="leading-[1.08] text-ask-ink">
            <span className="block font-editorial text-4xl text-crimson sm:text-5xl">
              Semua Layanan
            </span>
            <span className="block font-display text-3xl font-bold sm:text-4xl">
              untuk Transaksi yang Tenang
            </span>
          </h2>
        </div>

        <div className="divide-y divide-[#E3DAD6] border-y border-[#E3DAD6]">
          {SERVICE_ROWS.map((row, idx) => {
            const isOpen = activeServiceIdx === idx;
            return (
              <div
                key={row.number}
                className="grid grid-cols-1 items-center gap-5 py-6 sm:py-7 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => setActiveServiceIdx(idx)}
                    aria-expanded={isOpen}
                    className="group flex w-full items-baseline gap-5 text-left"
                  >
                    <span
                      className={`w-10 shrink-0 font-display text-lg font-semibold tabular-nums transition-colors ${
                        isOpen ? "text-crimson" : "text-ask-muted"
                      }`}
                    >
                      {row.number}
                    </span>
                    <span
                      className={`font-display text-xl font-semibold transition-colors sm:text-2xl ${
                        isOpen
                          ? "text-ask-ink"
                          : "text-ask-muted group-hover:text-ask-ink"
                      }`}
                    >
                      {row.title}
                    </span>
                  </button>

                  <div
                    className="ask-accordion-panel lg:pl-[60px]"
                    data-open={isOpen}
                  >
                    <div className="ask-accordion-inner space-y-4">
                      <p className="max-w-md pt-2.5 text-sm leading-relaxed text-ask-muted">
                        {row.description}
                      </p>
                      <Link
                        to={row.to}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ask-ink px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson ask-press"
                      >
                        <span>{row.cta}</span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => setActiveServiceIdx(idx)}
                    aria-label={`Tampilkan layanan ${row.title}`}
                    className={`relative block w-full overflow-hidden rounded-2xl bg-seafoam-soft transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "h-56 sm:h-64" : "h-20 sm:h-24"
                    }`}
                  >
                    <img
                      src={row.image}
                      alt={row.title}
                      width={720}
                      height={480}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Cerita & Testimoni Klien (CMS-driven, honest fallback when empty) */}
      <section
        aria-labelledby="heading-testimoni"
        className="bg-ask-surface-warm py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <h2 id="heading-testimoni" className="leading-[1.08] text-ask-ink">
              <span className="block font-editorial text-4xl text-petrol sm:text-5xl">
                Setiap Transaksi
              </span>
              <span className="block font-display text-3xl font-bold sm:text-4xl">
                Punya Cerita Berharga
              </span>
            </h2>
            <p className="mt-3 text-sm text-ask-muted">
              Pengalaman klien yang telah selesai bertransaksi bersama Amanah
              Selaras Karya.
            </p>
          </div>

          {testimonials.length > 0 && activeStory ? (
            <div
              className="relative flex min-h-[480px] flex-col justify-end overflow-hidden rounded-[24px] bg-ask-ink pt-32 sm:min-h-[540px] sm:rounded-[28px] sm:pt-36"
              onMouseEnter={() => setStoryPaused(true)}
              onMouseLeave={() => setStoryPaused(false)}
              onFocusCapture={() => setStoryPaused(true)}
              onBlurCapture={() => setStoryPaused(false)}
            >
              {/* Full-bleed background image synced to the centered testimonial */}
              <div className="absolute inset-0" aria-hidden="true">
                {testimonialBackdrops.map((bg, i) => {
                  const isActive = i === storyIdx;
                  return (
                    <div
                      key={`${bg}-${i}`}
                      className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? "scale-100 opacity-100"
                          : "pointer-events-none scale-[1.04] opacity-0"
                      }`}
                    >
                      <img
                        src={bg}
                        alt=""
                        width={1280}
                        height={720}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  );
                })}
                <div className="absolute inset-0 bg-gradient-to-t from-ask-ink/90 via-ask-ink/35 to-ask-ink/15" />
              </div>

              {/* Main row: Left dark-petrol heading panel + 3 sliding white cards */}
              <div className="relative z-10 flex flex-col gap-3 px-3.5 pb-3 md:flex-row md:items-stretch md:gap-4 md:px-0 md:pb-4 md:pr-6">
                {/* Left dark-petrol card (compact horizontal bar on mobile, tall side panel on desktop) */}
                <div className="flex shrink-0 flex-row items-center gap-3 rounded-[18px] bg-[#133B46]/95 px-4 py-3 text-white shadow-xl backdrop-blur-sm md:w-52 md:flex-col md:items-start md:justify-center md:gap-0 md:rounded-l-none md:rounded-r-[24px] md:px-7 md:py-8 lg:w-56">
                  <Quote
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-white/40 md:mb-3 md:h-7 md:w-7"
                  />
                  <h3 className="font-display text-base font-bold leading-snug text-white md:text-2xl">
                    Apa kata klien kami
                  </h3>
                </div>

                {/* 3 White testimonial cards (center highlighted, shifts left every 2s) */}
                <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
                  {carouselSlots.map(({ item, idx, isCenter }) => {
                    const rating = Math.max(
                      1,
                      Math.min(5, Math.round(item.rating ?? 5))
                    );
                    const initials = item.name
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? "")
                      .join("");
                    const cardPropertyLine = [
                      item.propertyLabel?.trim(),
                      item.propertyTitle?.trim(),
                    ]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <article
                        key={`${item.name}-${idx}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => selectStory(idx)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectStory(idx);
                          }
                        }}
                        className={`flex cursor-pointer flex-col justify-between rounded-[20px] bg-white p-5 text-center shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isCenter
                            ? `z-10 scale-100 opacity-100 ring-1 ring-white/80 ${
                                storyDir === 1 ? "ask-slide-next" : "ask-slide-prev"
                              }`
                            : "hidden scale-[0.94] opacity-90 hover:opacity-100 md:flex"
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          {item.avatarUrl ? (
                            <img
                              src={item.avatarUrl}
                              alt={`Foto ${item.name}`}
                              width={56}
                              height={56}
                              loading="lazy"
                              className="h-14 w-14 rounded-full border-2 border-[#EAE2DE] object-cover shadow-sm"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="flex h-14 w-14 items-center justify-center rounded-full bg-petrol text-sm font-bold text-white shadow-sm"
                            >
                              {initials || "AS"}
                            </span>
                          )}

                          <p className="mt-3 font-display text-sm font-bold text-ask-ink">
                            {item.name}
                          </p>
                          {item.role ? (
                            <p className="mt-0.5 text-[11px] text-ask-muted">
                              {item.role}
                            </p>
                          ) : null}

                          <div
                            role="img"
                            aria-label={`Rating ${rating} dari 5 bintang`}
                            className="mt-2 flex items-center justify-center gap-0.5"
                          >
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                aria-hidden="true"
                                className={`h-3.5 w-3.5 ${
                                  i < rating
                                    ? "fill-[#F59E0B] text-[#F59E0B]"
                                    : "fill-transparent text-[#D4CBC7]"
                                }`}
                              />
                            ))}
                          </div>

                          <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-ask-ink/85">
                            &ldquo;{item.quote}&rdquo;
                          </p>
                        </div>

                        {cardPropertyLine ? (
                          <p className="mt-4 truncate border-t border-[#F0EAE7] pt-2.5 text-[11px] font-medium text-petrol">
                            {cardPropertyLine}
                          </p>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Bottom bar: pagination dots + centered property caption */}
              <div className="relative z-10 flex items-center justify-between gap-2 px-4 pb-4 pt-1 sm:px-7 sm:pb-5 sm:pt-2">
                {testimonials.length > 1 ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setStoryManuallyPaused((v) => !v)}
                      aria-label={
                        storyManuallyPaused
                          ? "Putar otomatis testimoni"
                          : "Jeda otomatis testimoni"
                      }
                      aria-pressed={storyManuallyPaused}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/60"
                    >
                      {storyManuallyPaused ? (
                        <Play aria-hidden="true" className="h-3.5 w-3.5" />
                      ) : (
                        <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>
                    {testimonials.map((t, i) => (
                      <button
                        key={`${t.name}-${i}`}
                        type="button"
                        onClick={() => selectStory(i)}
                        aria-label={`Pilih testimoni ${t.name}`}
                        aria-current={i === storyIdx ? "true" : undefined}
                        className="inline-flex h-11 min-w-7 items-center justify-center rounded-full"
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === storyIdx
                              ? "w-6 bg-seafoam"
                              : "w-1.5 bg-white/55 hover:bg-white/85"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <span />
                )}

                {activePropertyLabel ? (
                  <Link
                    to={
                      activeStory.propertySlug
                        ? `/properti/${activeStory.propertySlug}`
                        : "/katalog"
                    }
                    className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-black/60 sm:text-xs"
                  >
                    <Home
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-seafoam"
                    />
                    <span className="truncate">
                      {activePropertyLabel}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                    />
                  </Link>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl rounded-[28px] border border-[#EAE2DE] bg-surface p-8 text-center shadow-sm sm:p-10">
              <p className="font-editorial text-2xl text-petrol">
                Ulasan Terverifikasi
              </p>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted">
                Kami hanya menayangkan testimoni dari klien yang telah selesai
                bertransaksi dan memberikan izin publikasi. Ulasan terverifikasi
                akan tampil otomatis di sini setelah dipublikasikan melalui CMS.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/tentang-kami"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press"
                >
                  <span>Pelajari Standar Kami</span>
                </Link>
                <Link
                  to="/kontak"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DDD4CF] bg-canvas px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
                >
                  <span>Konsultasi Langsung</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Artikel Properti + Form Kunjungan Privat & Titip Jual */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        {/* Article Preview */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-editorial text-3xl text-petrol">
              Panduan & Edukasi
            </p>
            <h2 className="font-display text-2xl font-bold text-ask-ink sm:text-3xl">
              Artikel Properti & Tips KPR
            </h2>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link
              to="/kontak#faq"
              className="inline-flex min-h-11 items-center text-ask-muted hover:text-ask-ink"
            >
              Lihat FAQ
            </Link>
            <Link
              to="/artikel"
              className="inline-flex min-h-11 items-center gap-1.5 text-petrol hover:text-crimson"
            >
              <span>Semua Artikel</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <article key={article.id} className="group flex flex-col">
              <Link
                to={`/artikel/${article.slug}`}
                className="mb-3.5 block aspect-[16/10] overflow-hidden rounded-[20px] border border-[#EAE2DE] bg-seafoam-soft"
              >
                <img
                  src={article.coverUrl || "/images/ask-house-cluster.jpg"}
                  alt={article.title}
                  width={640}
                  height={400}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </Link>
              <p className="mb-1 text-xs text-ask-muted">
                {article.category} ·{" "}
                {formatDateSafe(article.publishedAt, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <h3 className="font-display text-base font-bold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
                <Link
                  to={`/artikel/${article.slug}`}
                  className="hover:underline"
                >
                  {article.title}
                </Link>
              </h3>
            </article>
          ))}
        </div>

        {/* Jadwalkan Kunjungan Privat Card (keeps live WordPress Inquiry form) */}
        <div
          id="kunjungan-privat"
          className="mt-16 grid scroll-mt-20 grid-cols-1 gap-8 rounded-[28px] bg-petrol-dark p-6 text-white shadow-xl shadow-ask-ink/12 sm:p-9 lg:grid-cols-12 lg:p-12"
        >
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div>
              <p className="font-editorial text-3xl text-seafoam">
                Jadwalkan Kunjungan Privat
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                Ingin survei lokasi atau menitipkan properti Anda?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                Isi formulir singkat di samping agar tim kami segera menghubungi
                Anda untuk jadwal survei, konsultasi KPR/legalitas, atau diskusi
                pemasaran aset.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/titip-jual"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
              >
                <span>
                  {settings.siteContent?.heroCtaSecondary?.trim() ||
                    "Titip Jual Properti"}
                </span>
              </Link>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-semibold text-white hover:bg-white/20 ask-press"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4 text-seafoam" />
                  <span>Chat WhatsApp</span>
                </a>
              ) : (
                <Link
                  to="/kontak"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-semibold text-white hover:bg-white/20 ask-press"
                >
                  <span>Halaman Kontak</span>
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-[22px] bg-surface p-6 text-ask-ink lg:col-span-6">
            {visitState.status === "success" ? (
              <div
                role="status"
                className="space-y-2 rounded-2xl border border-[#CFE4E2] bg-seafoam-soft p-5 text-sm text-ask-ink ask-page-enter"
              >
                <p className="flex items-center gap-2 font-bold text-petrol-dark">
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                  Permintaan Kunjungan Terkirim
                </p>
                <p className="text-xs leading-relaxed text-ask-muted">
                  {visitState.message}
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onVisitSubmit)}
                noValidate
                className="space-y-3.5"
              >
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register("website")}
                />
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="home-visit-nama"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="home-visit-nama"
                      type="text"
                      placeholder="Nama Anda"
                      {...register("nama")}
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol"
                    />
                    {errors.nama ? (
                      <p className="mt-1 pl-2 text-xs text-crimson">
                        {errors.nama.message}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label
                      htmlFor="home-visit-wa"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="home-visit-wa"
                      type="tel"
                      placeholder="0812xxxxxxxx"
                      {...register("whatsapp")}
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm tabular-nums text-ask-ink focus:border-petrol"
                    />
                    {errors.whatsapp ? (
                      <p className="mt-1 pl-2 text-xs text-crimson">
                        {errors.whatsapp.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="home-visit-catatan"
                    className="mb-1.5 block text-xs font-semibold text-ask-ink"
                  >
                    Kebutuhan / Rencana Jadwal Survei (Opsional)
                  </label>
                  <textarea
                    id="home-visit-catatan"
                    rows={2}
                    placeholder="Contoh: Rumah 3 KT di Jakarta Selatan, survei akhir pekan"
                    {...register("catatan")}
                    className="w-full rounded-[18px] border border-[#E6DDD9] bg-canvas px-4 py-3 text-sm text-ask-ink focus:border-petrol"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ask-muted">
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
                  <div
                    role="alert"
                    className="space-y-2 rounded-xl border border-crimson/30 bg-[#FFF0EF] px-3.5 py-2.5 text-xs text-crimson"
                  >
                    <p>{visitState.message}</p>
                    {visitState.waLink ? (
                      <a
                        href={visitState.waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold text-petrol-dark underline"
                      >
                        Atau kirim langsung melalui WhatsApp
                      </a>
                    ) : null}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={visitState.status === "submitting"}
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press"
                >
                  {visitState.status === "submitting"
                    ? "Mengirim..."
                    : "Kirim Permintaan Kunjungan"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
