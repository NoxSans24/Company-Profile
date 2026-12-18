import { useState } from "react";
import {
  Link,
  useLoaderData,
  useOutletContext,
  useRevalidator,
} from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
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
import { PropertyCard } from "~/components/property-card";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import {
  buildWhatsAppUrl,
  calculateKprMonthly,
  formatRupiah,
  propertyTypeLabel,
  sanitizeRichHtml,
} from "~/lib/utils";
import { Button } from "~/components/ui/button";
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
  const image = prop?.gallery?.[0]?.url || "/images/hero-villa.jpg";
  return [
    { title },
    { name: "description", content: desc },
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
  return { result, related, slug: params.slug };
}

export default function PropertyDetailPage() {
  const { toast } = useToast();
  const { result, related, slug } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const revalidator = useRevalidator();
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dpPercent, setDpPercent] = useState(20);
  const [tenorYears, setTenorYears] = useState(15);
  const [interestRate, setInterestRate] = useState(7.5);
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

  if (result.error || !result.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Properti Tidak Dapat Dimuat"
          message={result.error || "Properti yang Anda cari tidak ditemukan."}
          onRetry={() => revalidator.revalidate()}
        />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link to="/katalog">Kembali ke Katalog</Link>
          </Button>
        </div>
      </div>
    );
  }

  const property = result.data;
  const currentImg = property.gallery[activePhoto] ?? property.gallery[0];
  const priceValue = property.harga ?? 0;
  const showKprSim =
    property.enableKpr !== false &&
    property.tujuan !== "sewa" &&
    priceValue > 0;
  const { dpAmount, loanPrincipal, estimatedMonthly } = showKprSim
    ? calculateKprMonthly(priceValue, dpPercent, tenorYears, interestRate)
    : { dpAmount: 0, loanPrincipal: 0, estimatedMonthly: 0 };

  const listingJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.excerpt || property.kondisi || property.title,
    ...(property.gallery[0]?.url ? { image: property.gallery.map((g) => g.url) } : {}),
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

  const waMessage = `Halo Amanah Selaras Karya, saya tertarik dengan properti "${property.title}" (${property.lokasi || slug}). Mohon informasi lebih lanjut dan jadwal survei.`;
  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);
  const waKprUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    showKprSim
      ? `Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai proses KPR untuk properti "${property.title}" (estimasi DP ${dpPercent}%, tenor ${tenorYears} tahun, perkiraan cicilan ${formatRupiah(estimatedMonthly)}/bln).`
      : `Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai proses KPR untuk properti "${property.title}".`
  );

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: "/" },
      { "@type": "ListItem", position: 2, name: "Katalog", item: "/katalog" },
      { "@type": "ListItem", position: 3, name: property.title },
    ],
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

  const handlePrevPhoto = () => {
    if (property.gallery.length < 2) return;
    setActivePhoto((prev) =>
      prev === 0 ? property.gallery.length - 1 : prev - 1
    );
  };

  const handleNextPhoto = () => {
    if (property.gallery.length < 2) return;
    setActivePhoto((prev) => (prev + 1) % property.gallery.length);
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
      setSubmitState({
        status: "error",
        message: msg,
      });
      toast(msg, "error");
      return;
    }

    setSubmitState({
      status: "success",
      message: res.data.message,
    });
    toast("Permintaan jadwal survei berhasil dikirim.", "success");
    reset();
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {/* Breadcrumb & Header */}
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-petrol-muted">
            <Link to="/" className="hover:underline">
              Beranda
            </Link>{" "}
            /{" "}
            <Link to="/katalog" className="hover:underline">
              Katalog
            </Link>{" "}
            / <span className="font-semibold text-petrol">{property.title}</span>
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded bg-seafoam-soft px-2.5 py-1 text-xs font-semibold uppercase text-petrol">
                  {property.tujuan === "sewa" ? "Disewa" : "Dijual"}
                </span>
                {property.tipe ? (
                  <span className="rounded bg-petrol px-2.5 py-1 text-xs font-semibold text-white">
                    {propertyTypeLabel(property.tipe)}
                  </span>
                ) : null}
                <span className="rounded border border-seafoam/60 bg-surface px-2.5 py-1 text-xs font-semibold uppercase text-petrol">
                  {property.status === "terjual"
                    ? "Terjual"
                    : property.status === "tersewa"
                      ? "Tersewa"
                      : property.status === "siap_huni"
                        ? "Siap Huni"
                        : "Tersedia"}
                </span>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-medium text-petrol sm:text-4xl">
                {property.title}
              </h1>
              {property.lokasi ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-petrol-muted">
                  <MapPin aria-hidden="true" className="h-4 w-4 text-crimson" />
                  <span>{property.lokasi}</span>
                </p>
              ) : null}
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <div className="md:text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
                  Harga Penawaran
                </p>
                <p className="font-serif text-3xl font-semibold text-crimson">
                  {formatRupiah(property.harga)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {property.brochureUrl ? (
                  <a
                    href={property.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded border border-petrol bg-petrol px-3 text-xs font-semibold text-white hover:bg-petrol-dark"
                  >
                    Unduh Brosur PDF
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded border border-seafoam/60 bg-surface px-3 text-xs font-semibold text-petrol hover:bg-seafoam-soft"
                >
                  {copied ? (
                    <>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-petrol" />
                      Tautan Disalin
                    </>
                  ) : (
                    <>
                      <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
                      Bagikan Properti
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Body */}
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 Cols */}
          <div className="space-y-8 lg:col-span-8">
            {/* Gallery with Prev/Next & Lightbox */}
            <div className="space-y-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-seafoam/50 bg-seafoam-soft">
                {currentImg ? (
                  <>
                    <img
                      src={currentImg.url}
                      alt={currentImg.alt}
                      width={currentImg.width || 1200}
                      height={currentImg.height || 750}
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Perbesar foto properti"
                      className="absolute bottom-3 right-3 inline-flex min-h-10 items-center gap-1.5 rounded bg-petrol/90 px-3 text-xs font-semibold text-white hover:bg-petrol"
                    >
                      <Expand aria-hidden="true" className="h-3.5 w-3.5" />
                      Perbesar ({activePhoto + 1}/{property.gallery.length})
                    </button>
                    {property.gallery.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={handlePrevPhoto}
                          aria-label="Foto sebelumnya"
                          className="absolute left-3 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-petrol shadow hover:bg-surface"
                        >
                          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextPhoto}
                          aria-label="Foto berikutnya"
                          className="absolute right-3 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-petrol shadow hover:bg-surface"
                        >
                          <ChevronRight aria-hidden="true" className="h-5 w-5" />
                        </button>
                      </>
                    ) : null}
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-petrol-muted">
                    <Building2 aria-hidden="true" className="h-10 w-10" />
                    <span className="text-sm">Foto properti belum tersedia</span>
                  </div>
                )}
              </div>

              {property.gallery.length > 1 ? (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {property.gallery.map((img, idx) => (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => setActivePhoto(idx)}
                      aria-label={`Lihat foto ${idx + 1}`}
                      className={`aspect-[4/3] overflow-hidden rounded border-2 ${
                        idx === activePhoto
                          ? "border-crimson"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        width={240}
                        height={180}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}

              {currentImg ? (
                <Dialog.Root open={lightboxOpen} onOpenChange={setLightboxOpen}>
                  <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-50 bg-petrol-dark/80 backdrop-blur-xs" />
                    <Dialog.Content className="fixed inset-4 z-50 m-auto flex max-h-[90vh] max-w-5xl flex-col items-center justify-center focus:outline-none">
                      <Dialog.Title className="sr-only">
                        Galeri foto {property.title}
                      </Dialog.Title>
                      <Dialog.Description className="sr-only">
                        Tampilan layar penuh foto properti
                      </Dialog.Description>
                      <div className="relative w-full overflow-hidden rounded-lg bg-petrol-dark">
                        <img
                          src={currentImg.url}
                          alt={currentImg.alt}
                          referrerPolicy="no-referrer"
                          className="max-h-[80vh] w-full object-contain"
                        />
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            aria-label="Tutup pratinjau foto"
                            className="absolute right-3 top-3 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-surface text-petrol shadow"
                          >
                            <X aria-hidden="true" className="h-5 w-5" />
                          </button>
                        </Dialog.Close>
                      </div>
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>
              ) : null}
            </div>

            {/* Specifications (only render available fields) */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {property.luasBangunan ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Luas Bangunan
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.luasBangunan} m²
                  </p>
                </div>
              ) : null}
              {property.luasTanah ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Luas Tanah
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.luasTanah} m²
                  </p>
                </div>
              ) : null}
              {property.kamarTidur ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Kamar Tidur
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.kamarTidur}
                  </p>
                </div>
              ) : null}
              {property.kamarMandi ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Kamar Mandi
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.kamarMandi}
                  </p>
                </div>
              ) : null}
              {property.garasi ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Garasi
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.garasi}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Description & Condition */}
            <section className="rounded-lg border border-seafoam/50 bg-surface p-6">
              <h2 className="font-serif text-2xl font-medium text-petrol">
                Deskripsi & Kondisi Properti
              </h2>
              {property.description ? (
                <div
                  className="prose prose-sm mt-3 max-w-none text-petrol-muted"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichHtml(property.description),
                  }}
                />
              ) : (
                <p className="mt-3 text-sm text-petrol-muted">
                  Deskripsi detail belum ditambahkan. Hubungi agen untuk
                  informasi lengkap.
                </p>
              )}

              {property.kondisi ? (
                <div className="mt-5 rounded bg-canvas p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-petrol">
                    Catatan Kondisi Fisik
                  </h3>
                  <p className="mt-1 text-sm text-petrol-muted">
                    {property.kondisi}
                  </p>
                </div>
              ) : null}

              {property.legalitasTerverifikasi ? (
                <div className="mt-4 flex items-center gap-2 rounded bg-seafoam-soft p-4 text-sm text-petrol">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-petrol" />
                  <span>
                    <strong>Status Legalitas Terverifikasi:</strong>{" "}
                    {property.legalitasTerverifikasi}
                  </span>
                </div>
              ) : null}

              {property.fasilitas.length > 0 ? (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
                    Fasilitas Properti
                  </h3>
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {property.fasilitas.map((f) => (
                      <li
                        key={f}
                        className="rounded border border-seafoam/40 bg-canvas px-3.5 py-2.5 text-sm text-petrol"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            {/* Nearby Facilities & Map (matching FigCraft Frame 02 Section 2511) */}
            <section className="rounded-lg border border-seafoam/50 bg-surface p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
                Lokasi & Aksesibilitas
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-petrol">
                Fasilitas Sekitar & Peta Lokasi
              </h2>
              {property.fasilitasSekitar.length > 0 ? (
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {property.fasilitasSekitar.map((item) => (
                    <li
                      key={item}
                      className="rounded bg-canvas px-3.5 py-2.5 text-sm text-petrol"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              {property.petaEmbedUrl ? (
                <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-lg border border-seafoam/40">
                  <iframe
                    title={`Peta lokasi ${property.title}`}
                    src={property.petaEmbedUrl}
                    width={800}
                    height={450}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed border-seafoam/70 bg-canvas px-6 py-8 text-center">
                  <MapPin aria-hidden="true" className="h-6 w-6 text-crimson" />
                  <p className="mt-2 text-sm font-semibold text-petrol">
                    Titik peta ditampilkan setelah data lokasi unit diverifikasi
                  </p>
                  <p className="mt-1 text-xs text-petrol-muted">
                    Hubungi tim Amanah Selaras Karya untuk mendapatkan titik
                    lokasi survei secara langsung.
                  </p>
                </div>
              )}
            </section>

            {/* Simulasi Estimasi KPR (matching FigCraft Frame 02 Section d, transparent disclaimer) */}
            <section className="rounded-lg border border-seafoam/50 bg-surface p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
                {showKprSim ? "Simulasi Estimasi Pembiayaan" : "Bantuan Pembiayaan"}
              </p>
              <h2 className="mt-1 font-serif text-xl font-medium text-petrol">
                {showKprSim
                  ? "Estimasi Cicilan KPR Properti Ini"
                  : "Butuh informasi proses KPR atau pembayaran?"}
              </h2>

              {showKprSim ? (
                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-petrol">
                      <label htmlFor="kpr-dp">Uang Muka (DP): {dpPercent}%</label>
                      <span>{formatRupiah(dpAmount)}</span>
                    </div>
                    <input
                      id="kpr-dp"
                      type="range"
                      min={10}
                      max={50}
                      step={5}
                      value={dpPercent}
                      onChange={(e) => setDpPercent(Number(e.target.value))}
                      className="mt-2 w-full accent-crimson"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="kpr-tenor"
                        className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                      >
                        Tenor Pinjaman
                      </label>
                      <select
                        id="kpr-tenor"
                        value={tenorYears}
                        onChange={(e) => setTenorYears(Number(e.target.value))}
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                      >
                        {[5, 10, 15, 20, 25].map((yr) => (
                          <option key={yr} value={yr}>
                            {yr} Tahun
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="kpr-rate"
                        className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                      >
                        Estimasi Suku Bunga (% / tahun)
                      </label>
                      <input
                        id="kpr-rate"
                        type="number"
                        step={0.25}
                        min={1}
                        max={20}
                        value={interestRate}
                        onChange={(e) =>
                          setInterestRate(Math.max(1, Number(e.target.value) || 7.5))
                        }
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-lg bg-petrol p-5 text-canvas sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-seafoam-light">
                        Perkiraan Cicilan per Bulan
                      </p>
                      <p className="mt-1 font-serif text-2xl font-semibold text-white">
                        {formatRupiah(estimatedMonthly)}{" "}
                        <span className="text-xs font-normal text-seafoam-light">
                          / bulan
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-seafoam-light">
                        Pokok pinjaman: {formatRupiah(loanPrincipal)}
                      </p>
                    </div>
                    {waKprUrl ? (
                      <Button asChild variant="primary">
                        <a
                          href={waKprUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Konsultasi KPR via WA
                        </a>
                      </Button>
                    ) : (
                      <Button asChild variant="primary">
                        <Link to="/kontak">Konsultasi KPR</Link>
                      </Button>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-petrol-muted">
                    *Simulasi bersifat estimasi indikatif dan bukan penawaran
                    mengikat. Suku bunga, biaya akad, dan persetujuan KPR
                    sepenuhnya mengikuti ketentuan bank rekanan.
                  </p>
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm text-petrol-muted">
                    Tim Amanah Selaras Karya siap membantu menjelaskan ketentuan
                    pembayaran sewa, legalitas perjanjian, atau pilihan properti
                    dijual dengan skema KPR.
                  </p>
                  <div className="mt-4">
                    {waKprUrl ? (
                      <Button asChild variant="secondary">
                        <a
                          href={waKprUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Konsultasi via WhatsApp
                        </a>
                      </Button>
                    ) : (
                      <Button asChild variant="secondary">
                        <Link to="/kontak">Konsultasi dengan Agen</Link>
                      </Button>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>

          {/* Right 4 Cols: WhatsApp + Survey Form */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4 rounded-lg border border-seafoam/50 bg-surface p-6">
              <h2 className="font-serif text-xl font-medium text-petrol">
                Hubungi Agen & Jadwalkan Survei
              </h2>
              <p className="text-xs leading-relaxed text-petrol-muted">
                Tanyakan detail unit atau jadwalkan survei lokasi bersama tim
                Amanah Selaras Karya.
              </p>

              {waUrl ? (
                <Button asChild variant="primary" className="w-full">
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    Hubungi Agen via WhatsApp
                  </a>
                </Button>
              ) : null}

              <div className="border-t border-seafoam/40 pt-4">
                <h3 className="text-sm font-semibold text-petrol">
                  Formulir Jadwal Survei
                </h3>

                {submitState.status === "success" ? (
                  <div
                    role="status"
                    className="mt-3 rounded border border-seafoam bg-seafoam-soft p-4 text-sm text-petrol"
                  >
                    <p className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                      Permintaan Terkirim
                    </p>
                    <p className="mt-1 text-xs text-petrol-muted">
                      {submitState.message}
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="mt-3 space-y-3"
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
                        className="mb-1 block text-xs font-semibold text-petrol-muted"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="survei-nama"
                        type="text"
                        aria-invalid={Boolean(errors.nama)}
                        aria-describedby={errors.nama ? "survei-nama-err" : undefined}
                        {...register("nama")}
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                      />
                      {errors.nama ? (
                        <p id="survei-nama-err" className="mt-1 text-xs text-crimson">
                          {errors.nama.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="survei-wa"
                        className="mb-1 block text-xs font-semibold text-petrol-muted"
                      >
                        Nomor WhatsApp *
                      </label>
                      <input
                        id="survei-wa"
                        type="tel"
                        placeholder="0812xxxxxxxx"
                        aria-invalid={Boolean(errors.whatsapp)}
                        aria-describedby={errors.whatsapp ? "survei-wa-err" : undefined}
                        {...register("whatsapp")}
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                      />
                      {errors.whatsapp ? (
                        <p id="survei-wa-err" className="mt-1 text-xs text-crimson">
                          {errors.whatsapp.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="survei-catatan"
                        className="mb-1 block text-xs font-semibold text-petrol-muted"
                      >
                        Rencana Hari / Catatan (Opsional)
                      </label>
                      <textarea
                        id="survei-catatan"
                        rows={3}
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

                    {submitState.status === "error" ? (
                      <p role="alert" className="text-xs text-crimson">
                        {submitState.message}
                      </p>
                    ) : null}

                    <Button
                      type="submit"
                      variant={waUrl ? "secondary" : "primary"}
                      disabled={submitState.status === "submitting"}
                      className="w-full"
                    >
                      {submitState.status === "submitting"
                        ? "Mengirim..."
                        : "Jadwalkan Survei Lokasi"}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Properti Lainnya */}
        {related.length > 0 ? (
          <section className="mt-14 border-t border-seafoam/40 pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
                  Pilihan Lainnya
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-petrol">
                  Properti Lain yang Mungkin Sesuai
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to="/katalog">Lihat Katalog</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
