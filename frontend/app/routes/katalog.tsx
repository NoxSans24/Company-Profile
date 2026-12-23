import { useState } from "react";
import {
  Form,
  Link,
  useLoaderData,
  useNavigation,
  useOutletContext,
  useRevalidator,
  useSearchParams,
} from "react-router";
import {
  Bookmark,
  Building2,
  ChevronDown,
  Home,
  KeyRound,
  MapPin,
  MessageCircle,
  RotateCcw,
  SlidersHorizontal,
  Store,
  Trees,
} from "lucide-react";
import type { Route } from "./+types/katalog";
import { fetchProperties, type BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl, propertyTypeLabel } from "~/lib/utils";
import { PropertyCard } from "~/components/property-card";
import { SlidingTabs } from "~/components/sliding-tabs";
import { useSavedProperties } from "~/components/saved-properties";
import {
  EmptyState,
  ErrorState,
  PropertyGridSkeleton,
} from "~/components/ui-states";

export function meta() {
  const title = "Katalog Properti Dijual & Disewa | Amanah Selaras Karya";
  const desc =
    "Telusuri daftar properti dijual dan disewa dari Amanah Selaras Karya dengan filter lokasi, tipe, harga, luas tanah/bangunan, dan jumlah kamar.";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  const result = await fetchProperties({
    ...params,
    per_page: "12",
  });
  return { result, params };
}

const CATEGORY_CHIPS = [
  { value: "", label: "Semua Tipe", Icon: Building2 },
  { value: "rumah_primary", label: "Rumah Primary", Icon: Home },
  { value: "rumah_secondary", label: "Rumah Secondary", Icon: KeyRound },
  { value: "tanah_kavling", label: "Tanah Kavling", Icon: Trees },
  { value: "ruko", label: "Ruko", Icon: Store },
  { value: "apartemen", label: "Apartemen", Icon: Building2 },
  { value: "komersial", label: "Properti Komersial", Icon: Store },
];

export default function KatalogPage() {
  const { result, params } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const { savedSlugs, isSaved, toggleSave } = useSavedProperties();

  const [savedOnly, setSavedOnly] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(
    Boolean(params.min_lt || params.min_lb || params.min_kt)
  );

  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";
  const filters = result.data?.availableFilters ?? null;

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value.trim()) next.set(key, value.trim());
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const handleReset = () => {
    setSavedOnly(false);
    setSearchParams({});
  };

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(params);
    if (nextPage > 1) next.set("page", String(nextPage));
    else next.delete("page");
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilterCount = [
    Boolean(params.lokasi),
    Boolean(params.tipe),
    Boolean(params.tujuan),
    Boolean(params.max_harga),
    Boolean(params.min_lt),
    Boolean(params.min_lb),
    Boolean(params.min_kt),
    savedOnly,
  ].filter(Boolean).length;

  const rawItems = result.data?.items ?? [];
  const visibleItems = savedOnly
    ? rawItems.filter((item) => isSaved(item.slug))
    : rawItems;

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Halo Amanah Selaras Karya, saya sedang mencari properti dengan kriteria khusus dan ingin berkonsultasi."
  );

  const currentTujuan = (params.tujuan || "semua") as "semua" | "jual" | "sewa";
  const gridSignature = [
    params.tujuan,
    params.tipe,
    params.lokasi,
    params.max_harga,
    params.min_lt,
    params.min_lb,
    params.min_kt,
    params.sort,
    params.page,
    savedOnly,
  ].join("-");

  return (
    <div className="overflow-x-clip bg-canvas">
      {/* 1. Arched Editorial Header */}
      <section className="pb-4 pt-8 sm:pt-12">
        <div className="mx-auto mb-5 max-w-3xl px-5 text-center sm:mb-6 sm:px-6">
          <h1 className="text-balance leading-[1.06] text-ask-ink">
            <span className="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[60px]">
              Katalog Pilihan
            </span>
            <span className="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">
              Properti Dijual & Disewa Terkurasi
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-ask-muted sm:text-sm">
            Jelajahi hunian, apartemen, ruko boulevard, dan tanah kavling siap
            bangun dengan rincian legalitas lengkap dan harga transparan.
          </p>
        </div>

        {/* Organic Curved Architectural Showcase Window */}
        <div className="relative w-full">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 sm:h-24"
            style={{
              background:
                "linear-gradient(to bottom, #FFF7F5 0%, rgba(255, 247, 245, 0.72) 30%, rgba(255, 247, 245, 0) 100%)",
            }}
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-px left-0 z-10 h-8 w-full sm:h-14"
            aria-hidden="true"
          >
            <path
              d="M0,0 L1440,0 L1440,22 C1160,72 880,58 720,44 C540,30 260,68 0,26 Z"
              fill="#FFF7F5"
              fillOpacity="0.45"
            />
            <path
              d="M0,0 L1440,0 L1440,12 C1140,56 880,40 720,28 C540,16 260,52 0,16 Z"
              fill="#FFF7F5"
            />
          </svg>

          <div className="relative h-56 w-full overflow-hidden sm:h-72 lg:h-[340px]">
            <img
              src="/images/ask-townhouse.jpg"
              alt="Koleksi properti terkurasi PT Amanah Selaras Karya"
              width={1440}
              height={600}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-ask-ink/10 via-transparent to-ask-ink/25"
              aria-hidden="true"
            />
          </div>

          <svg
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-px left-0 z-10 h-8 w-full sm:h-12"
            aria-hidden="true"
          >
            <path d="M0,60 L1440,60 L1440,38 Q720,-8 0,38 Z" fill="#FFF7F5" />
          </svg>
        </div>

        {/* 2. Floating Rounded White Filter & Search Dock */}
        <div className="relative z-20 mx-auto -mt-6 max-w-5xl px-4 sm:-mt-10 lg:-mt-12">
          <section
            aria-label="Filter pencarian katalog"
            className="space-y-4 rounded-[24px] border border-[#EAE2DE] bg-surface p-4 shadow-xl shadow-ask-ink/8 sm:p-6"
          >
            {/* Top Row: Sliding Tabs + Saved + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="no-scrollbar max-w-full overflow-x-auto">
                <SlidingTabs<"semua" | "jual" | "sewa">
                  ariaLabel="Status transaksi"
                  size="sm"
                  value={currentTujuan}
                  onChange={(tx) =>
                    updateParam("tujuan", tx === "semua" ? "" : tx)
                  }
                  options={[
                    { id: "semua", label: "Semua Status" },
                    { id: "jual", label: "Dijual" },
                    { id: "sewa", label: "Disewa" },
                  ]}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSavedOnly((prev) => !prev)}
                  aria-pressed={savedOnly}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold ask-press ${
                    savedOnly
                      ? "border-crimson bg-crimson text-white"
                      : "border-ask-border bg-canvas text-ask-ink hover:border-petrol"
                  }`}
                >
                  <Bookmark
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    fill={savedOnly ? "currentColor" : "none"}
                  />
                  <span className="tabular-nums">
                    Tersimpan ({savedSlugs.length})
                  </span>
                </button>

                {activeFilterCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full px-3.5 text-xs font-semibold text-crimson hover:bg-[#FFF0EF] ask-press"
                  >
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Reset ({activeFilterCount})</span>
                  </button>
                ) : null}
              </div>
            </div>

            {/* Primary Search Form */}
            <Form method="get" action="/katalog" className="space-y-4">
              {params.tujuan ? (
                <input type="hidden" name="tujuan" value={params.tujuan} />
              ) : null}
              {params.sort ? (
                <input type="hidden" name="sort" value={params.sort} />
              ) : null}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <label
                    htmlFor="cat-lokasi"
                    className="mb-1 block text-[11px] font-semibold text-ask-muted"
                  >
                    Lokasi / Kawasan
                  </label>
                  <div className="relative">
                    <MapPin
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol"
                    />
                    {filters && filters.locations.length > 0 ? (
                      <select
                        id="cat-lokasi"
                        name="lokasi"
                        value={params.lokasi || ""}
                        onChange={(e) => updateParam("lokasi", e.target.value)}
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-4 text-sm text-ask-ink focus:border-petrol"
                      >
                        <option value="">Semua Area</option>
                        {filters.locations.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="cat-lokasi"
                        name="lokasi"
                        type="text"
                        defaultValue={params.lokasi || ""}
                        placeholder="Ketik kota atau kawasan..."
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-10 pr-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"
                      />
                    )}
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="cat-tipe"
                    className="mb-1 block text-[11px] font-semibold text-ask-muted"
                  >
                    Tipe Properti
                  </label>
                  <select
                    id="cat-tipe"
                    name="tipe"
                    value={params.tipe || ""}
                    onChange={(e) => updateParam("tipe", e.target.value)}
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol"
                  >
                    <option value="">Semua Tipe</option>
                    {(filters && filters.types.length > 0
                      ? filters.types
                      : [
                          "rumah_primary",
                          "rumah_secondary",
                          "tanah_kavling",
                          "ruko",
                          "apartemen",
                          "komersial",
                        ]
                    ).map((t) => (
                      <option key={t} value={t}>
                        {propertyTypeLabel(t)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="cat-harga"
                    className="mb-1 block text-[11px] font-semibold text-ask-muted"
                  >
                    Harga Maksimal
                  </label>
                  <select
                    id="cat-harga"
                    name="max_harga"
                    value={params.max_harga || ""}
                    onChange={(e) => updateParam("max_harga", e.target.value)}
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol"
                  >
                    <option value="">Semua Harga</option>
                    <option value="1000000000">Sampai Rp 1 M</option>
                    <option value="2500000000">Sampai Rp 2,5 M</option>
                    <option value="5000000000">Sampai Rp 5 M</option>
                    <option value="10000000000">Sampai Rp 10 M</option>
                  </select>
                </div>

                <div className="flex items-end lg:col-span-2">
                  <button
                    type="button"
                    onClick={() => setAdvancedOpen((prev) => !prev)}
                    aria-expanded={advancedOpen}
                    className={`inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold ask-press ${
                      advancedOpen
                        ? "border-ask-ink bg-ask-ink text-white"
                        : "border-[#DDD4CF] bg-surface text-ask-ink hover:border-petrol"
                    }`}
                  >
                    <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Filter</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 transition-transform duration-250 ${
                        advancedOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Smooth Accordion Advanced Filters */}
              <div className="ask-accordion-panel" data-open={advancedOpen}>
                <div className="ask-accordion-inner">
                  <div className="grid grid-cols-1 gap-3.5 border-t border-[#F0EAE7] pt-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label
                        htmlFor="cat-min-lt"
                        className="mb-1.5 block text-xs font-semibold text-ask-muted"
                      >
                        Min. Luas Tanah (m²)
                      </label>
                      <input
                        id="cat-min-lt"
                        name="min_lt"
                        type="number"
                        min={0}
                        defaultValue={params.min_lt || ""}
                        placeholder="Contoh: 90"
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-xs tabular-nums text-ask-ink"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cat-min-lb"
                        className="mb-1.5 block text-xs font-semibold text-ask-muted"
                      >
                        Min. Luas Bangunan (m²)
                      </label>
                      <input
                        id="cat-min-lb"
                        name="min_lb"
                        type="number"
                        min={0}
                        defaultValue={params.min_lb || ""}
                        placeholder="Contoh: 70"
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-xs tabular-nums text-ask-ink"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cat-min-kt"
                        className="mb-1.5 block text-xs font-semibold text-ask-muted"
                      >
                        Min. Kamar Tidur
                      </label>
                      <select
                        id="cat-min-kt"
                        name="min_kt"
                        defaultValue={params.min_kt || ""}
                        className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-xs text-ask-ink"
                      >
                        <option value="">Semua</option>
                        <option value="2">Minimal 2 KT</option>
                        <option value="3">Minimal 3 KT</option>
                        <option value="4">Minimal 4 KT</option>
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="inline-flex h-11 w-full items-center justify-center rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
                      >
                        Terapkan Filter
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Form>
          </section>
        </div>
      </section>

      {/* 3. Visual Category Quick-Filter Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-2 pt-6 sm:px-6 lg:px-8">
        <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-2">
          {CATEGORY_CHIPS.map(({ value, label, Icon }) => {
            const active = (params.tipe || "") === value;
            return (
              <button
                key={value || "all"}
                type="button"
                onClick={() => updateParam("tipe", value)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-xs font-semibold transition-all duration-200 ask-press ${
                  active
                    ? "border-petrol bg-petrol text-white shadow-sm"
                    : "border-ask-border bg-surface text-ask-ink hover:border-seafoam"
                }`}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Gallery Results Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-ask-border pb-6">
          <p
            key={`${visibleItems.length}-${params.lokasi || "all"}`}
            className="text-sm tabular-nums text-ask-muted ask-text-reveal"
          >
            {result.data ? (
              <>
                Menampilkan{" "}
                <strong className="text-ask-ink">{visibleItems.length}</strong>{" "}
                dari{" "}
                <strong className="text-ask-ink">{result.data.total}</strong>{" "}
                listing terkurasi
                {params.lokasi ? (
                  <span>
                    {" "}
                    di <strong className="text-petrol">{params.lokasi}</strong>
                  </span>
                ) : null}
              </>
            ) : (
              "Katalog Properti"
            )}
          </p>

          <label className="inline-flex items-center gap-2 text-xs text-ask-muted">
            <span>Urutkan:</span>
            <select
              aria-label="Urutkan daftar properti"
              value={params.sort || "terbaru"}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="h-11 rounded-full border border-ask-border bg-surface px-4 text-xs font-medium text-ask-ink"
            >
              <option value="terbaru">Terbaru</option>
              <option value="harga_asc">Harga Terendah</option>
              <option value="harga_desc">Harga Tertinggi</option>
            </select>
          </label>
        </div>

        {isLoading ? (
          <PropertyGridSkeleton count={6} />
        ) : result.error ? (
          <ErrorState
            title="Gagal Memuat Katalog Properti"
            message={result.error}
            onRetry={() => revalidator.revalidate()}
          />
        ) : visibleItems.length === 0 ? (
          <EmptyState
            title="Belum ada properti yang cocok dengan filter ini"
            description={
              savedOnly
                ? "Anda belum menyimpan unit yang cocok dengan filter saat ini. Matikan filter tersimpan atau simpan unit terlebih dahulu."
                : "Coba longgarkan rentang harga, lokasi, atau reset filter untuk melihat seluruh pilihan listing kami."
            }
            actionLabel="Tampilkan Semua Properti"
            onAction={handleReset}
          />
        ) : (
          <div className="space-y-6">
            {result.data?.isDummy ? (
              <p
                role="note"
                className="rounded-2xl border border-[#CFE4E2] bg-seafoam-soft px-4 py-3 text-xs text-petrol-dark"
              >
                <strong>Mode Pratinjau:</strong> Menampilkan data contoh
                sementara. Listing asli dari WordPress CMS akan tampil otomatis
                begitu dipublikasikan.
              </p>
            ) : null}

            <div
              key={gridSignature}
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {visibleItems.map((property, idx) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  saved={isSaved(property.slug)}
                  onToggleSave={toggleSave}
                  staggerIndex={idx}
                />
              ))}
            </div>

            {/* Server-Side Pagination Controls */}
            {result.data && result.data.totalPages > 1 && !savedOnly ? (
              <nav
                aria-label="Navigasi halaman katalog"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-ask-border pt-8"
              >
                <p className="text-xs font-medium tabular-nums text-ask-muted">
                  Halaman {result.data.page} dari {result.data.totalPages}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={result.data.page <= 1}
                    onClick={() => handlePageChange(result.data!.page - 1)}
                    className="inline-flex h-11 items-center rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol disabled:opacity-45 ask-press"
                  >
                    Sebelumnya
                  </button>
                  {Array.from(
                    { length: result.data.totalPages },
                    (_, i) => i + 1
                  ).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      aria-current={
                        pageNum === result.data!.page ? "page" : undefined
                      }
                      onClick={() => handlePageChange(pageNum)}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ask-press ${
                        pageNum === result.data!.page
                          ? "bg-petrol-dark text-white"
                          : "border border-ask-border bg-surface text-ask-ink hover:border-petrol"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={result.data.page >= result.data.totalPages}
                    onClick={() => handlePageChange(result.data!.page + 1)}
                    className="inline-flex h-11 items-center rounded-full border border-ask-border bg-surface px-4 text-xs font-semibold text-ask-ink hover:border-petrol disabled:opacity-45 ask-press"
                  >
                    Berikutnya
                  </button>
                </div>
              </nav>
            ) : null}
          </div>
        )}

        {/* Editorial Bottom CTA */}
        <div className="relative mt-16 flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-petrol-dark p-8 text-white sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="mb-1 font-editorial text-2xl text-seafoam sm:text-3xl">
              Belum Menemukan Unit yang Pas?
            </p>
            <h2 className="font-display text-xl font-bold leading-snug sm:text-2xl">
              Sampaikan kriteria Anda atau titipkan aset untuk kami pasarkan.
            </h2>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                <span>Konsultasi WA</span>
              </a>
            ) : (
              <Link
                to="/kontak"
                className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-crimson px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
              >
                <span>Hubungi Tim Kami</span>
              </Link>
            )}
            <Link
              to="/titip-jual"
              className="inline-flex min-h-12 items-center whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-5 text-xs font-semibold text-white hover:bg-white/25 ask-press"
            >
              Titip Jual Properti
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
