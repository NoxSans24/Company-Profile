import { useEffect, useRef, useState } from "react";
import {
  Link,
  data,
  useLoaderData,
  useOutletContext,
  useRevalidator,
} from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bath,
  BedDouble,
  Bookmark,
  Building2,
  Car,
  Check,
  CheckCircle2,
  Download,
  LayoutGrid,
  MapPin,
  Maximize2,
  MessageCircle,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Route } from "./+types/properti.$slug";
import {
  fetchProperties,
  fetchPropertyBySlug,
  submitInquiry,
  type BusinessSettings,
} from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import {
  buildWhatsAppUrl,
  calculateKprMonthly,
  formatRentalPeriod,
  formatRupiah,
  propertyTypeLabel,
  resolvePropertyWhatsAppNumber,
  safeJsonLd,
  sanitizeMapsEmbedUrl,
  sanitizeRichHtml,
} from "~/lib/utils";
import { PropertyCard } from "~/components/property-card";
import { SlidingTabs } from "~/components/sliding-tabs";
import { useSavedProperties } from "~/components/saved-properties";
import { useToast } from "~/components/ui/toast";
import { ErrorState } from "~/components/ui-states";

export function meta({ data }: Route.MetaArgs) {
  const prop = data?.result?.data;
  const title = prop?.title
    ? `${prop.title} | Amanah Selaras Karya`
    : "Detail Properti | Amanah Selaras Karya";
  const desc =
    prop?.excerpt ||
    "Informasi lengkap properti dijual dan disewa dari Amanah Selaras Karya.";
  const image = prop?.gallery?.[0]?.url || "/images/ask-hero.jpg";
  return [
    { title },
    { name: "description", content: desc },
    ...(prop ? [] : [{ name: "robots", content: "noindex" }]),
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
    { name: "twitter:image", content: image },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const [result, listRes] = await Promise.all([
    fetchPropertyBySlug(params.slug),
    fetchProperties({ per_page: "4", sort: "terbaru" }),
  ]);
  const related = (listRes.data?.items ?? [])
    .filter((item) => item.slug !== params.slug)
    .slice(0, 3);
  const payload = { result, related, slug: params.slug };
  return result.data && !result.error
    ? payload
    : data(payload, { status: 404 });
}

type InfoTab = "spesifikasi" | "lokasi" | "kpr";
const TENOR_OPTIONS = [5, 10, 15, 20, 25];

export default function PropertyDetailPage() {
  const { toast } = useToast();
  const { result, related, slug } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const revalidator = useRevalidator();
  const { isSaved, toggleSave } = useSavedProperties();

  const [activePhoto, setActivePhoto] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [galleryGridOpen, setGalleryGridOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<InfoTab>("spesifikasi");
  const [copied, setCopied] = useState(false);
  const [popKey, setPopKey] = useState(0);

  // Mobile swipe gesture state
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef<number | null>(null);

  // KPR Simulator state
  const [dpPercent, setDpPercent] = useState(20);
  const [tenorYears, setTenorYears] = useState(15);
  const [interestRateInput, setInterestRateInput] = useState("7.5");
  const parsedRate = Number(interestRateInput);
  const interestRate =
    interestRateInput.trim() !== "" && Number.isFinite(parsedRate) && parsedRate >= 0
      ? Math.min(50, parsedRate)
      : 7.5;

  const [submitState, setSubmitState] = useState<{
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

  const gallery = result.data?.gallery ?? [];
  const imageCount = gallery.length;

  // Reset active photo when navigating between property slugs
  useEffect(() => {
    setActivePhoto(0);
    setActiveTab("spesifikasi");
    setSubmitState({ status: "idle" });
  }, [slug]);

  useEffect(() => {
    if (!lightboxOpen || imageCount < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setSlideDir(1);
        setActivePhoto((prev) => (prev + 1) % imageCount);
      }
      if (e.key === "ArrowLeft") {
        setSlideDir(-1);
        setActivePhoto((prev) => (prev - 1 + imageCount) % imageCount);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, imageCount]);

  if (result.error || !result.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Properti Tidak Dapat Dimuat"
          message={result.error || "Properti yang Anda cari tidak ditemukan."}
          onRetry={() => revalidator.revalidate()}
        />
        <div className="mt-6 text-center">
          <Link
            to="/katalog"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </div>
    );
  }

  const property = result.data;
  const saved = isSaved(property.slug);
  const currentImg = gallery[activePhoto] ?? gallery[0];
  const priceValue = property.harga ?? 0;
  const showKprSim =
    property.enableKpr !== false && property.tujuan !== "sewa" && priceValue > 0;

  const { dpAmount, loanPrincipal, estimatedMonthly } = showKprSim
    ? calculateKprMonthly(priceValue, dpPercent, tenorYears, interestRate)
    : { dpAmount: 0, loanPrincipal: 0, estimatedMonthly: 0 };

  const statusBadgeLabel =
    property.status === "terjual"
      ? "Terjual"
      : property.status === "tersewa"
        ? "Tersewa"
        : property.status === "siap_huni"
          ? "Siap Huni"
          : "Tersedia";

  const legalClean = property.legalitasTerverifikasi
    ? property.legalitasTerverifikasi.replace(/^\[CONTOH\]\s*/i, "")
    : "";

  const waMessage = `Halo Amanah Selaras Karya, saya tertarik dengan properti "${property.title}" (${property.lokasi || slug}) seharga ${formatRupiah(property.harga)}. Mohon informasi lebih lanjut dan jadwal survei lokasi.`;
  const contactWhatsapp = resolvePropertyWhatsAppNumber(
    property.whatsappNumber,
    settings.whatsappNumber
  );
  const waUrl = buildWhatsAppUrl(contactWhatsapp, waMessage);
  const waKprUrl = buildWhatsAppUrl(
    contactWhatsapp,
    showKprSim
      ? `Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai proses KPR untuk properti "${property.title}" (estimasi DP ${dpPercent}%, tenor ${tenorYears} tahun, perkiraan cicilan ${formatRupiah(estimatedMonthly)}/bln).`
      : `Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai pembiayaan properti "${property.title}".`
  );

  const stepImage = (dir: -1 | 1) => {
    if (imageCount <= 1) return;
    setSlideDir(dir);
    setActivePhoto((prev) => (prev + dir + imageCount) % imageCount);
  };

  const openLightbox = (idx: number) => {
    setSlideDir(idx >= activePhoto ? 1 : -1);
    setActivePhoto(idx);
    setGalleryGridOpen(false);
    setLightboxOpen(true);
  };

  const openAllPhotos = () => {
    setLightboxOpen(false);
    setGalleryGridOpen(true);
  };

  const handleTouchStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (imageCount <= 1) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragStartX.current = e.clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handleTouchMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    setDragOffset(Math.max(-120, Math.min(120, dx)));
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    if (dragOffset < -45) stepImage(1);
    else if (dragOffset > 45) stepImage(-1);
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handleSaveToggle = () => {
    setPopKey((k) => k + 1);
    toggleSave(property.slug);
    toast(
      saved ? "Properti dihapus dari tersimpan." : "Properti disimpan.",
      "info"
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast("Tautan properti berhasil disalin.", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      toast("Gagal menyalin tautan.", "error");
    }
  };

  const onSubmit = async (values: SurveiFormValues) => {
    setSubmitState({ status: "submitting" });
    const res = await submitInquiry({
      jenis: "survei",
      nama: values.nama,
      whatsapp: values.whatsapp,
      catatan: values.catatan,
      propertiSlug: property.slug,
      persetujuan: values.persetujuan,
      website: values.website,
    });

    if (res.error || !res.data?.ok) {
      const msg =
        res.error ||
        "Permintaan gagal dikirim. Silakan coba lagi atau hubungi langsung via WhatsApp.";
      setSubmitState({ status: "error", message: msg });
      toast(msg, "error");
      return;
    }

    setSubmitState({ status: "success", message: res.data.message });
    toast("Permintaan jadwal survei berhasil dikirim.", "success");
    reset();
  };

  const tabOptions: { id: InfoTab; label: string }[] = showKprSim
    ? [
        { id: "spesifikasi", label: "Spesifikasi" },
        { id: "lokasi", label: "Lokasi & Akses" },
        { id: "kpr", label: "Simulasi KPR" },
      ]
    : [
        { id: "spesifikasi", label: "Spesifikasi" },
        { id: "lokasi", label: "Lokasi & Akses" },
      ];

  const dimensionSpecs = [
    {
      label: "Luas Tanah",
      value: property.luasTanah ? `${property.luasTanah} m²` : "-",
    },
    {
      label: "Luas Bangunan",
      value: property.luasBangunan ? `${property.luasBangunan} m²` : "-",
    },
    {
      label: "Kamar Tidur",
      value: property.kamarTidur ? `${property.kamarTidur} Kamar` : "-",
    },
    {
      label: "Kamar Mandi",
      value: property.kamarMandi ? `${property.kamarMandi} Kamar` : "-",
    },
    {
      label: "Garasi / Carport",
      value: property.garasi || "-",
    },
  ];

  const legalSpecs = [
    { label: "Tipe Properti", value: propertyTypeLabel(property.tipe) },
    {
      label: "Tujuan Transaksi",
      value: property.tujuan === "sewa" ? "Disewa" : "Dijual",
    },
    { label: "Status Unit", value: statusBadgeLabel },
    {
      label: "Legalitas",
      value: property.legalitasTerverifikasi || "Konfirmasi dengan agen",
    },
    {
      label: "Kondisi Fisik",
      value: property.kondisi || "Siap survei lokasi",
    },
  ];

  const listingJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.excerpt || property.kondisi || property.title,
    ...(gallery[0]?.url ? { image: gallery.map((g) => g.url) } : {}),
    ...(property.harga
      ? {
          offers: {
            "@type": "Offer",
            price: property.harga,
            priceCurrency: "IDR",
            availability:
              property.status === "terjual" || property.status === "tersewa"
                ? "https://schema.org/SoldOut"
                : "https://schema.org/InStock",
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: "/" },
      { "@type": "ListItem", position: 2, name: "Katalog", item: "/katalog" },
      { "@type": "ListItem", position: 3, name: property.title },
    ],
  };

  return (
    <div className="overflow-x-clip bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(listingJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />

      {/* Desktop Top Utility Strip */}
      <div className="mx-auto hidden max-w-7xl items-center justify-between gap-6 px-8 pb-5 pt-7 lg:flex">
        <div className="flex items-center gap-4">
          <Link
            to="/katalog"
            className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-semibold text-ask-ink hover:text-crimson ask-press"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ask-border bg-surface transition-colors group-hover:border-crimson">
              <ArrowLeft
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              />
            </span>
            <span>Kembali ke Katalog</span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          {property.brochureUrl ? (
            <a
              href={property.brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-petrol bg-petrol px-4 text-xs font-semibold text-white hover:bg-petrol-dark ask-press"
            >
              <Download aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Brosur PDF</span>
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                <span>Tautan Disalin</span>
              </>
            ) : (
              <>
                <Share2 aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                <span>Bagikan</span>
              </>
            )}
          </button>

          {imageCount > 1 ? (
            <button
              type="button"
              onClick={openAllPhotos}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
            >
              <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
              <span className="tabular-nums">Semua Foto ({imageCount})</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleSaveToggle}
            aria-pressed={saved}
            className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold ask-press ${
              saved
                ? "border-crimson bg-crimson text-white"
                : "border-ask-border bg-surface text-ask-ink hover:border-petrol"
            }`}
          >
            <span
              key={popKey}
              className={popKey > 0 ? "ask-pop inline-flex" : "inline-flex"}
            >
              <Bookmark
                aria-hidden="true"
                className="h-3.5 w-3.5"
                fill={saved ? "currentColor" : "none"}
              />
            </span>
            <span>{saved ? "Tersimpan" : "Simpan Unit"}</span>
          </button>
        </div>
      </div>

      {/* 1A. Mobile Full-Bleed Swipeable Gallery (< lg) */}
      <section className="lg:hidden">
        <div
          className="relative aspect-[4/3] w-full touch-pan-y select-none overflow-hidden bg-ask-ink sm:aspect-[16/10]"
          onPointerDown={handleTouchStart}
          onPointerMove={handleTouchMove}
          onPointerUp={handleTouchEnd}
          onPointerCancel={handleTouchEnd}
          onPointerLeave={handleTouchEnd}
        >
          {currentImg ? (
            <div
              key={`mob-img-${activePhoto}`}
              style={{
                transform: isDragging
                  ? `translate3d(${dragOffset}px, 0, 0)`
                  : "translate3d(0, 0, 0)",
                transition: isDragging
                  ? "none"
                  : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`h-full w-full ${
                !isDragging
                  ? slideDir === 1
                    ? "ask-slide-next"
                    : "ask-slide-prev"
                  : ""
              }`}
            >
              <button
                type="button"
                onClick={() => openLightbox(activePhoto)}
                className="block h-full w-full"
                aria-label={`Perbesar foto ${activePhoto + 1}`}
              >
                <img
                  src={currentImg.url}
                  alt={currentImg.alt || `${property.title} - foto ${activePhoto + 1}`}
                  width={currentImg.width || 1200}
                  height={currentImg.height || 800}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none h-full w-full object-cover"
                />
              </button>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-white/75">
              <Building2 aria-hidden="true" className="h-10 w-10" />
              <span className="text-sm">Foto properti belum tersedia</span>
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ask-ink/40 via-transparent to-ask-ink/50"
            aria-hidden="true"
          />

          {/* Top Floating Controls */}
          <div className="absolute left-3.5 right-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
            <Link
              to="/katalog"
              aria-label="Kembali ke katalog"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-md ask-press"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                aria-label="Bagikan tautan properti"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-md ask-press"
              >
                {copied ? (
                  <Check aria-hidden="true" className="h-4 w-4 text-petrol" />
                ) : (
                  <Share2 aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={handleSaveToggle}
                aria-label={saved ? "Hapus dari tersimpan" : "Simpan unit"}
                aria-pressed={saved}
                className={`flex h-11 w-11 items-center justify-center rounded-full shadow-md ask-press ${
                  saved
                    ? "bg-crimson text-white"
                    : "bg-surface/92 text-ask-ink"
                }`}
              >
                <span
                  key={`mob-${popKey}`}
                  className={popKey > 0 ? "ask-pop inline-flex" : "inline-flex"}
                >
                  <Bookmark
                    aria-hidden="true"
                    className="h-4 w-4"
                    fill={saved ? "currentColor" : "none"}
                  />
                </span>
              </button>
            </div>
          </div>

          {imageCount > 1 ? (
            <>
              <button
                type="button"
                onClick={() => stepImage(-1)}
                aria-label="Foto sebelumnya"
                className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/85 text-ask-ink shadow-sm ask-press"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepImage(1)}
                aria-label="Foto berikutnya"
                className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/85 text-ask-ink shadow-sm ask-press"
              >
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </>
          ) : null}

          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
            <span className="rounded-full bg-ask-ink/70 px-3 py-1 text-[11px] font-semibold text-white">
              {property.tujuan === "sewa" ? "Disewa" : "Dijual"} ·{" "}
              {statusBadgeLabel}
            </span>

            {imageCount > 1 ? (
              <button
                type="button"
                onClick={openAllPhotos}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface/92 px-3 py-1 text-[11px] font-semibold tabular-nums text-ask-ink shadow-sm ask-press"
              >
                <LayoutGrid aria-hidden="true" className="h-3 w-3 text-petrol" />
                <span>
                  {activePhoto + 1}/{imageCount}
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Mobile Thumbnail Filmstrip */}
        {imageCount > 1 ? (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-1 pt-3">
            {gallery.map((img, i) => (
              <button
                key={`mob-th-${img.url}-${i}`}
                type="button"
                onClick={() => {
                  setSlideDir(i > activePhoto ? 1 : -1);
                  setActivePhoto(i);
                }}
                aria-label={`Pilih foto ${i + 1}`}
                className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  i === activePhoto
                    ? "scale-[1.03] border-crimson opacity-100"
                    : "border-transparent opacity-65"
                }`}
              >
                <img
                  src={img.url}
                  alt=""
                  width={120}
                  height={90}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {/* 1B. Desktop Cinematic Stage + Floating Filmstrip (lg+) */}
      <section className="mx-auto hidden max-w-7xl px-8 lg:block">
        <div className="group relative h-[460px] overflow-hidden rounded-[32px] bg-ask-ink shadow-2xl shadow-ask-ink/12 xl:h-[520px]">
          {currentImg ? (
            <button
              type="button"
              onClick={() => openLightbox(activePhoto)}
              aria-label={`Perbesar foto ${activePhoto + 1}`}
              className="absolute inset-0 block h-full w-full cursor-zoom-in"
            >
              <div
                key={`desk-stage-${activePhoto}`}
                className={`absolute inset-0 ${
                  slideDir === 1 ? "ask-slide-next" : "ask-slide-prev"
                }`}
              >
                <img
                  src={currentImg.url}
                  alt={currentImg.alt || `${property.title} - foto ${activePhoto + 1}`}
                  width={currentImg.width || 1400}
                  height={currentImg.height || 900}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              </div>
            </button>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-white/75">
              <Building2 aria-hidden="true" className="h-12 w-12" />
              <span className="text-sm">Foto properti belum tersedia</span>
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ask-ink/25 via-transparent to-ask-ink/55"
            aria-hidden="true"
          />

          {/* Top Bar */}
          <div className="pointer-events-none absolute left-6 right-6 top-6 z-10 flex items-center justify-between gap-4">
            <span className="rounded-full border border-white/25 bg-ask-ink/60 px-4 py-1.5 text-xs font-semibold text-white">
              {property.tujuan === "sewa" ? "Disewa" : "Dijual"} ·{" "}
              {statusBadgeLabel}
              {legalClean ? ` · ${legalClean}` : ""}
            </span>

            {imageCount > 1 ? (
              <span className="rounded-full border border-white/25 bg-ask-ink/60 px-3.5 py-1.5 text-xs font-semibold tabular-nums text-white">
                {activePhoto + 1 < 10 ? `0${activePhoto + 1}` : activePhoto + 1}{" "}
                / {imageCount < 10 ? `0${imageCount}` : imageCount}
              </span>
            ) : null}
          </div>

          {/* Prev / Next Arrows */}
          {imageCount > 1 ? (
            <>
              <button
                type="button"
                onClick={() => stepImage(-1)}
                aria-label="Foto sebelumnya"
                className="group/prev absolute left-6 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-lg hover:bg-crimson hover:text-white ask-arrow-btn"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepImage(1)}
                aria-label="Foto berikutnya"
                className="group/next absolute right-6 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-surface/92 text-ask-ink shadow-lg hover:bg-crimson hover:text-white ask-arrow-btn"
              >
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </>
          ) : null}

          {/* Floating Filmstrip Dock */}
          {imageCount > 1 ? (
            <div className="absolute bottom-5 left-1/2 z-10 flex max-w-[calc(100%-3rem)] -translate-x-1/2 items-center gap-2 rounded-[22px] border border-white/25 bg-ask-ink/70 p-2 shadow-2xl">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                {gallery.map((img, i) => (
                  <button
                    key={`desk-th-${img.url}-${i}`}
                    type="button"
                    onClick={() => {
                      setSlideDir(i > activePhoto ? 1 : -1);
                      setActivePhoto(i);
                    }}
                    aria-label={`Tampilkan foto ${i + 1}`}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-[14px] border-2 transition-all duration-300 ${
                      i === activePhoto
                        ? "scale-[1.04] border-white opacity-100 shadow-md"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt=""
                      width={160}
                      height={112}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <div className="mx-0.5 h-9 w-px shrink-0 bg-white/25" aria-hidden="true" />

              <button
                type="button"
                onClick={openAllPhotos}
                className="inline-flex h-14 shrink-0 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-[14px] bg-surface px-4 text-xs font-bold text-ask-ink transition-colors hover:bg-crimson hover:text-white ask-press"
              >
                <LayoutGrid aria-hidden="true" className="h-4 w-4" />
                <span className="text-[10px] tabular-nums">{imageCount} Foto</span>
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* 2. Editorial Title, Details & Sticky Survey/Reservation Card */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Main Column (7 cols) */}
          <div className="space-y-10 lg:col-span-7">
            <div>
              <p className="mb-1 font-editorial text-2xl text-petrol sm:text-3xl">
                {propertyTypeLabel(property.tipe)}
                {property.lokasi ? ` · ${property.lokasi}` : ""}
              </p>
              <h1 className="text-balance font-display text-3xl font-bold leading-[1.12] text-ask-ink sm:text-4xl lg:text-[42px]">
                {property.title}
              </h1>
              {property.lokasi ? (
                <p className="mt-2.5 inline-flex items-start gap-1.5 text-xs text-ask-muted sm:text-sm">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-crimson"
                  />
                  <span>{property.lokasi}</span>
                </p>
              ) : null}

              {/* Mobile Price & Brochure */}
              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#E8DFDB] pt-4 lg:hidden">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-ask-muted">
                    {property.tujuan === "sewa"
                      ? `Harga Sewa (${formatRentalPeriod(property.periodeSewa, "text")})`
                      : "Harga Penawaran"}
                  </p>
                  <p className="mt-0.5 font-display text-3xl font-bold tabular-nums text-crimson">
                    {formatRupiah(property.harga)}
                    {property.tujuan === "sewa" && property.harga ? (
                      <span className="ml-1.5 whitespace-nowrap font-sans text-sm font-semibold text-ask-muted">
                        {formatRentalPeriod(property.periodeSewa, "slash")}
                      </span>
                    ) : null}
                  </p>
                </div>
                {property.brochureUrl ? (
                  <a
                    href={property.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-petrol px-4 text-xs font-semibold text-white ask-press"
                  >
                    <Download aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Brosur PDF</span>
                  </a>
                ) : null}
              </div>

              {/* Spec Pill Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {property.luasTanah ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink">
                    <Maximize2 aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                    <span>LT {property.luasTanah} m²</span>
                  </span>
                ) : null}
                {property.luasBangunan ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink">
                    <span>LB {property.luasBangunan} m²</span>
                  </span>
                ) : null}
                {property.kamarTidur ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink">
                    <BedDouble aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                    <span>{property.kamarTidur} KT</span>
                  </span>
                ) : null}
                {property.kamarMandi ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-ask-ink">
                    <Bath aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                    <span>{property.kamarMandi} KM</span>
                  </span>
                ) : null}
                {property.garasi ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE2DE] bg-surface px-3.5 py-2 text-xs font-semibold text-ask-ink">
                    <Car aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                    <span>{property.garasi}</span>
                  </span>
                ) : null}
                {property.legalitasTerverifikasi ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-seafoam-soft px-3.5 py-2 text-xs font-semibold text-petrol-dark">
                    <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                    <span>{property.legalitasTerverifikasi}</span>
                  </span>
                ) : null}
              </div>
            </div>

            {/* Description & Numbered Features */}
            <div className="space-y-6 border-t border-[#E6DDD9] pt-8">
              {property.excerpt ? (
                <p className="font-editorial text-2xl leading-snug text-petrol sm:text-3xl">
                  &ldquo;{property.excerpt}&rdquo;
                </p>
              ) : null}

              {property.description ? (
                <div
                  className="prose prose-sm max-w-none space-y-3 text-sm leading-[1.85] text-[#425A63] sm:text-[15px]"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichHtml(property.description),
                  }}
                />
              ) : (
                <p className="text-sm text-ask-muted">
                  Deskripsi detail belum ditambahkan. Hubungi agen untuk
                  informasi lengkap unit ini.
                </p>
              )}

              {property.kondisi ? (
                <div className="rounded-2xl border border-[#EAE2DE] bg-surface p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-petrol">
                    Catatan Kondisi Fisik
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ask-ink">
                    {property.kondisi}
                  </p>
                </div>
              ) : null}

              {property.fasilitas.length > 0 ? (
                <div>
                  <h2 className="mb-3 font-editorial text-2xl text-petrol">
                    Fasilitas Properti
                  </h2>
                  <ul className="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]">
                    {property.fasilitas.map((feat, idx) => (
                      <li
                        key={feat}
                        className="flex items-baseline gap-4 py-3.5 text-sm text-ask-ink"
                      >
                        <span className="w-7 shrink-0 font-editorial text-lg tabular-nums text-crimson">
                          {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* Tabbed Technical Details: Specs / Lokasi / Simulasi KPR */}
            <div className="space-y-6 pt-2">
              <div className="no-scrollbar overflow-x-auto pb-1">
                <SlidingTabs<InfoTab>
                  ariaLabel="Informasi teknis properti"
                  value={activeTab}
                  onChange={setActiveTab}
                  options={tabOptions}
                />
              </div>

              <div key={activeTab} role="tabpanel" className="ask-page-enter">
                {activeTab === "spesifikasi" ? (
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                    <div>
                      <p className="mb-3 font-editorial text-2xl text-petrol">
                        Dimensi & Ruang
                      </p>
                      <dl className="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]">
                        {dimensionSpecs.map((spec) => (
                          <div
                            key={spec.label}
                            className="flex items-center justify-between gap-3 py-3 text-sm"
                          >
                            <dt className="text-ask-muted">{spec.label}</dt>
                            <dd className="font-bold tabular-nums text-ask-ink">
                              {spec.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    <div>
                      <p className="mb-3 font-editorial text-2xl text-crimson">
                        Legalitas & Info Unit
                      </p>
                      <dl className="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]">
                        {legalSpecs.map((spec) => (
                          <div
                            key={spec.label}
                            className="flex items-center justify-between gap-3 py-3 text-sm"
                          >
                            <dt className="text-ask-muted">{spec.label}</dt>
                            <dd className="text-right font-bold text-ask-ink">
                              {spec.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                ) : null}

                {activeTab === "lokasi" ? (
                  <div className="space-y-5">
                    {property.fasilitasSekitar.length > 0 ? (
                      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {property.fasilitasSekitar.map((place) => (
                          <li
                            key={place}
                            className="rounded-2xl border border-[#EAE2DE] bg-surface px-4 py-3.5 text-sm text-ask-ink"
                          >
                            {place}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {sanitizeMapsEmbedUrl(property.petaEmbedUrl) ? (
                      <div className="aspect-[16/9] w-full overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-seafoam-soft">
                        <iframe
                          title={`Peta lokasi ${property.title}`}
                          src={sanitizeMapsEmbedUrl(property.petaEmbedUrl)!}
                          width={800}
                          height={450}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="h-full w-full border-0"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-start justify-between gap-5 rounded-[26px] bg-petrol-dark p-6 text-white sm:flex-row sm:items-center sm:p-8">
                        <div>
                          <p className="font-editorial text-xl text-seafoam">
                            Titik Lokasi Survei
                          </p>
                          <p className="mt-0.5 font-display text-xl font-bold">
                            {property.lokasi || "Lokasi Terverifikasi"}
                          </p>
                          <p className="mt-1 text-xs text-white/75">
                            Titik koordinat lengkap dibagikan langsung saat
                            penjadwalan survei bersama penasihat kami.
                          </p>
                        </div>
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
                          >
                            <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>Minta Titik Lokasi</span>
                          </a>
                        ) : null}
                      </div>
                    )}
                  </div>
                ) : null}

                {activeTab === "kpr" && showKprSim ? (
                  <div className="space-y-6 rounded-[26px] bg-petrol-dark p-6 text-white sm:p-8">
                    <div className="flex flex-col justify-between gap-3 border-b border-white/15 pb-5 sm:flex-row sm:items-end">
                      <div>
                        <p className="font-editorial text-2xl text-seafoam">
                          Estimasi Angsuran / Bulan
                        </p>
                        <p className="mt-1 font-display text-3xl font-bold tabular-nums text-white sm:text-4xl">
                          {formatRupiah(estimatedMonthly)}
                        </p>
                      </div>
                      <p className="text-xs tabular-nums text-white/80">
                        Pokok: {formatRupiah(loanPrincipal)}
                      </p>
                    </div>

                    <div className="space-y-4 text-xs sm:text-sm">
                      <div>
                        <div className="mb-2 flex justify-between">
                          <label htmlFor="kpr-dp" className="text-white/80">
                            Uang Muka (DP)
                          </label>
                          <span className="font-bold tabular-nums">
                            {dpPercent}% · {formatRupiah(dpAmount)}
                          </span>
                        </div>
                        <input
                          id="kpr-dp"
                          type="range"
                          min={10}
                          max={50}
                          step={5}
                          value={dpPercent}
                          onChange={(e) => setDpPercent(Number(e.target.value))}
                          className="w-full accent-seafoam"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <span className="mb-2 block text-white/80">Tenor</span>
                          <div className="grid grid-cols-5 gap-1.5">
                            {TENOR_OPTIONS.map((yr) => (
                              <button
                                key={yr}
                                type="button"
                                aria-pressed={tenorYears === yr}
                                onClick={() => setTenorYears(yr)}
                                className={`h-11 rounded-full text-xs font-semibold tabular-nums transition-all ask-press ${
                                  tenorYears === yr
                                    ? "bg-surface text-petrol-dark"
                                    : "bg-white/14 text-white hover:bg-white/24"
                                }`}
                              >
                                {yr}th
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="kpr-rate"
                            className="mb-2 block text-white/80"
                          >
                            Estimasi Bunga / tahun (%)
                          </label>
                          <input
                            id="kpr-rate"
                            type="number"
                            min={1}
                            max={20}
                            step={0.25}
                            value={interestRateInput}
                            onChange={(e) => setInterestRateInput(e.target.value)}
                            onBlur={() => {
                              const n = Number(interestRateInput);
                              const clamped =
                                interestRateInput.trim() === "" ||
                                !Number.isFinite(n)
                                  ? 7.5
                                  : Math.max(1, Math.min(20, n));
                              setInterestRateInput(String(clamped));
                            }}
                            className="h-11 w-full rounded-full border border-white/25 bg-white/12 px-4 tabular-nums text-white focus:border-seafoam"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                      <p className="text-xs leading-relaxed text-white/75">
                        *Simulasi indikatif dan tidak mengikat. Suku bunga serta
                        persetujuan mengikuti ketentuan bank rekanan.
                      </p>
                      {waKprUrl ? (
                        <a
                          href={waKprUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
                        >
                          <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Konsultasi KPR</span>
                          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right Sticky Reservation & Survey Form Column (5 cols) */}
          <aside id="form-survei" className="scroll-mt-20 lg:sticky lg:top-24 lg:col-span-5">
            <div className="space-y-6 rounded-[28px] border border-[#EAE2DE] bg-surface p-6 shadow-xl shadow-ask-ink/8 sm:p-8">
              {/* Desktop Price Header */}
              <div className="hidden items-start justify-between gap-4 border-b border-[#EFE7E3] pb-5 lg:flex">
                <div>
                  <p className="font-editorial text-xl text-petrol">
                    {property.tujuan === "sewa"
                      ? `Harga Sewa (${formatRentalPeriod(property.periodeSewa, "text")})`
                      : "Harga Penawaran"}
                  </p>
                  <p className="mt-1.5 font-display text-4xl font-bold leading-none tabular-nums text-crimson">
                    {formatRupiah(property.harga)}
                    {property.tujuan === "sewa" && property.harga ? (
                      <span className="ml-1.5 whitespace-nowrap font-sans text-sm font-semibold text-ask-muted">
                        {formatRentalPeriod(property.periodeSewa, "slash")}
                      </span>
                    ) : null}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-[#E6DDD9] bg-canvas px-3 py-1 text-xs font-semibold text-ask-muted">
                  {statusBadgeLabel}
                </span>
              </div>

              {showKprSim ? (
                <button
                  type="button"
                  onClick={() => setActiveTab("kpr")}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#EFE7E3] bg-canvas px-4 py-3.5 text-left transition-colors hover:border-seafoam ask-press"
                >
                  <span className="text-xs text-ask-muted">
                    Estimasi KPR (DP {dpPercent}%)
                  </span>
                  <span className="text-sm font-bold tabular-nums text-petrol-dark">
                    {formatRupiah(estimatedMonthly)} / bln
                  </span>
                </button>
              ) : null}

              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-crimson-hover ask-press"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <span>Jadwalkan Survei via WhatsApp</span>
                </a>
              ) : null}

              {/* Survey Inquiry Form (Live WordPress Database) */}
              <div className="border-t border-[#EFE7E3] pt-5">
                <h2 className="font-display text-xl font-bold text-ask-ink">
                  Formulir Jadwal Survei
                </h2>
                <p className="mt-1 text-xs text-ask-muted">
                  Tinggalkan kontak Anda agar penasihat kami menghubungi untuk
                  jadwal kunjungan lokasi.
                </p>

                {submitState.status === "success" ? (
                  <div
                    role="status"
                    className="mt-4 space-y-2 rounded-2xl border border-[#CFE4E2] bg-seafoam-soft p-4 text-sm text-ask-ink ask-page-enter"
                  >
                    <p className="flex items-center gap-2 font-bold text-petrol-dark">
                      <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                      Permintaan Terkirim
                    </p>
                    <p className="text-xs text-ask-muted">
                      {submitState.message}
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="mt-4 space-y-3.5"
                  >
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                      {...register("website")}
                    />

                    <div>
                      <label
                        htmlFor="survei-nama"
                        className="mb-1.5 block text-xs font-semibold text-ask-ink"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="survei-nama"
                        type="text"
                        placeholder="Nama Anda"
                        aria-invalid={Boolean(errors.nama)}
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
                        htmlFor="survei-wa"
                        className="mb-1.5 block text-xs font-semibold text-ask-ink"
                      >
                        Nomor WhatsApp *
                      </label>
                      <input
                        id="survei-wa"
                        type="tel"
                        placeholder="0812xxxxxxxx"
                        aria-invalid={Boolean(errors.whatsapp)}
                        {...register("whatsapp")}
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm tabular-nums text-ask-ink focus:border-petrol"
                      />
                      {errors.whatsapp ? (
                        <p className="mt-1 pl-2 text-xs text-crimson">
                          {errors.whatsapp.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="survei-catatan"
                        className="mb-1.5 block text-xs font-semibold text-ask-ink"
                      >
                        Rencana Hari / Catatan (Opsional)
                      </label>
                      <textarea
                        id="survei-catatan"
                        rows={2}
                        placeholder="Contoh: Ingin survei Sabtu pagi"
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

                    {submitState.status === "error" ? (
                      <p
                        role="alert"
                        className="rounded-xl border border-crimson/30 bg-[#FFF0EF] px-3.5 py-2.5 text-xs text-crimson"
                      >
                        {submitState.message}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      disabled={submitState.status === "submitting"}
                      className="inline-flex h-12 w-full items-center justify-center rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press"
                    >
                      {submitState.status === "submitting"
                        ? "Mengirim..."
                        : "Kirim Permintaan Survei"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 3. Related Listings */}
      {related.length > 0 ? (
        <section className="mx-auto max-w-7xl border-t border-[#E6DDD9] px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-20">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="mb-0.5 font-editorial text-3xl text-petrol">
                Pilihan Serupa
              </p>
              <h2 className="font-display text-2xl font-bold text-ask-ink sm:text-3xl">
                Properti Lain untuk Anda
              </h2>
            </div>
            <Link
              to="/katalog"
              className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-bold uppercase tracking-wider text-petrol hover:text-crimson sm:self-auto"
            >
              <span>Semua Katalog</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item, idx) => (
              <PropertyCard
                key={item.id}
                property={item}
                saved={isSaved(item.slug)}
                onToggleSave={toggleSave}
                staggerIndex={idx}
                whatsappNumber={settings.whatsappNumber}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* 4. Mobile Sticky Bottom Price & Action Dock (< lg) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ask-border bg-canvas/96 px-3.5 py-2.5 shadow-[0_-8px_28px_-16px_rgba(24,41,47,0.28)] sm:px-4 sm:py-3 lg:hidden">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-wider text-ask-muted">
              {property.tujuan === "sewa" ? "Harga Sewa" : "Harga Penawaran"}
            </p>
            <p className="truncate font-display text-base font-bold tabular-nums text-crimson sm:text-lg">
              {formatRupiah(property.harga)}
              {property.tujuan === "sewa" && property.harga ? (
                <span className="ml-1 whitespace-nowrap font-sans text-[11px] font-semibold text-ask-muted">
                  {formatRentalPeriod(property.periodeSewa, "slash")}
                </span>
              ) : null}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href="#form-survei"
              className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-seafoam-soft px-3.5 text-xs font-semibold text-petrol-dark sm:px-4 ask-press"
            >
              <span className="sm:hidden">Survei</span>
              <span className="hidden sm:inline">Form Survei</span>
            </a>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-crimson px-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-crimson-hover sm:px-5 ask-press"
              >
                <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sm:hidden">WA</span>
                <span className="hidden sm:inline">Survei WA</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {/* 5. All-Photos Editorial Grid Sheet (Radix Dialog) */}
      <Dialog.Root open={galleryGridOpen} onOpenChange={setGalleryGridOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ask-ink/50 ask-sheet-backdrop" />
          <Dialog.Content className="fixed inset-0 z-50 overflow-y-auto bg-canvas focus:outline-none ask-sheet-panel">
            <Dialog.Title className="sr-only">
              Semua foto {property.title}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              Galeri foto lengkap unit {property.title}
            </Dialog.Description>
            <div className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E6DDD9] bg-canvas/95 px-4 sm:px-8">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-ask-ink hover:text-crimson ask-press"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span>Kembali</span>
                </button>
              </Dialog.Close>
              <p className="truncate text-xs font-bold tabular-nums text-ask-ink sm:text-sm">
                Galeri Foto ({imageCount})
              </p>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Tutup galeri foto"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-ask-ink text-white ask-arrow-btn"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {gallery.map((img, i) => {
                  const isWide = i % 3 === 0;
                  return (
                    <button
                      key={`grid-img-${img.url}-${i}`}
                      type="button"
                      onClick={() => openLightbox(i)}
                      className={`group relative overflow-hidden rounded-[22px] bg-ask-ink ${
                        isWide
                          ? "aspect-[16/10] sm:col-span-2"
                          : "aspect-[4/3]"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt || `${property.title} - foto ${i + 1}`}
                        width={img.width || 1200}
                        height={img.height || 800}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-3 left-3 rounded-full bg-ask-ink/70 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white">
                        {i + 1} / {imageCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 6. Fullscreen Lightbox Viewer (Radix Dialog) */}
      <Dialog.Root open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ask-ink/95 ask-sheet-backdrop" />
          <Dialog.Content className="fixed inset-0 z-50 flex flex-col justify-between p-4 focus:outline-none sm:p-6">
            <Dialog.Title className="sr-only">
              Pratinjau foto penuh {property.title}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              Gunakan tombol panah kiri atau kanan untuk melihat foto lainnya
            </Dialog.Description>

            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{property.title}</p>
                <p className="text-xs tabular-nums text-white/70">
                  Foto {activePhoto + 1} dari {imageCount}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {imageCount > 1 ? (
                  <button
                    type="button"
                    onClick={openAllPhotos}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white hover:bg-white/25 ask-press"
                  >
                    <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Semua Foto</span>
                  </button>
                ) : null}
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Tutup tampilan penuh"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-crimson ask-arrow-btn"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </Dialog.Close>
              </div>
            </div>

            <div className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center">
              {currentImg ? (
                <div
                  key={`lb-${activePhoto}`}
                  className={`relative aspect-[4/3] max-h-[70vh] w-full overflow-hidden rounded-[20px] shadow-2xl sm:aspect-[16/10] sm:rounded-[26px] ${
                    slideDir === 1 ? "ask-slide-next" : "ask-slide-prev"
                  }`}
                >
                  <img
                    src={currentImg.url}
                    alt={currentImg.alt || `${property.title} - foto ${activePhoto + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain bg-ask-ink"
                  />
                </div>
              ) : null}

              {imageCount > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label="Foto sebelumnya"
                    className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ask-ink shadow-lg hover:bg-petrol-dark hover:text-white sm:left-4 sm:h-12 sm:w-12 ask-arrow-btn"
                  >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label="Foto berikutnya"
                    className="absolute right-2 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ask-ink shadow-lg hover:bg-petrol-dark hover:text-white sm:right-4 sm:h-12 sm:w-12 ask-arrow-btn"
                  >
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </>
              ) : null}
            </div>

            {imageCount > 1 ? (
              <div className="no-scrollbar flex items-center justify-center gap-2 overflow-x-auto pb-1">
                {gallery.map((img, i) => (
                  <button
                    key={`lb-th-${img.url}-${i}`}
                    type="button"
                    onClick={() => {
                      setSlideDir(i > activePhoto ? 1 : -1);
                      setActivePhoto(i);
                    }}
                    aria-label={`Tampilkan foto ${i + 1}`}
                    className={`aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:w-20 ${
                      i === activePhoto
                        ? "scale-105 border-crimson opacity-100"
                        : "border-transparent opacity-55 hover:opacity-90"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt=""
                      width={120}
                      height={90}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
