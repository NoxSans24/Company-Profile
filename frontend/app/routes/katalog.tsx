import { useState } from "react";
import {
  Form,
  useLoaderData,
  useNavigation,
  useRevalidator,
  useSearchParams,
} from "react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { SlidersHorizontal, X } from "lucide-react";
import type { Route } from "./+types/katalog";
import { fetchProperties, type AvailableFilters } from "~/lib/wp-api";
import { propertyTypeLabel } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { PropertyCard } from "~/components/property-card";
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

function FilterFields({
  params,
  filters,
  onReset,
  onCloseMobile,
}: {
  params: Record<string, string>;
  filters: AvailableFilters | null;
  onReset: () => void;
  onCloseMobile?: () => void;
}) {
  return (
    <Form
      method="get"
      action="/katalog"
      onSubmit={() => onCloseMobile?.()}
      className="space-y-4"
    >
      {params.sort ? <input type="hidden" name="sort" value={params.sort} /> : null}

      <div>
        <label
          htmlFor="flt-tujuan"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
        >
          Status Transaksi
        </label>
        <select
          id="flt-tujuan"
          name="tujuan"
          defaultValue={params.tujuan || ""}
          className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
        >
          <option value="">Dijual & Disewa</option>
          <option value="jual">Dijual</option>
          <option value="sewa">Disewa</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="flt-lokasi"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
        >
          Lokasi / Kawasan
        </label>
        {filters && filters.locations.length > 0 ? (
          <select
            id="flt-lokasi"
            name="lokasi"
            defaultValue={params.lokasi || ""}
            className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
          >
            <option value="">Semua lokasi</option>
            {filters.locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="flt-lokasi"
            name="lokasi"
            type="text"
            defaultValue={params.lokasi || ""}
            placeholder="Ketik kota atau kawasan"
            className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
          />
        )}
      </div>

      <div>
        <label
          htmlFor="flt-tipe"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
        >
          Tipe Properti
        </label>
        <select
          id="flt-tipe"
          name="tipe"
          defaultValue={params.tipe || ""}
          className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
        >
          <option value="">Semua tipe</option>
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

      <div>
        <label
          htmlFor="flt-max-harga"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
        >
          Harga Maksimal
        </label>
        <select
          id="flt-max-harga"
          name="max_harga"
          defaultValue={params.max_harga || ""}
          className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
        >
          <option value="">Semua harga</option>
          <option value="1000000000">Sampai Rp 1 M</option>
          <option value="2500000000">Sampai Rp 2,5 M</option>
          <option value="5000000000">Sampai Rp 5 M</option>
          <option value="10000000000">Sampai Rp 10 M</option>
        </select>
      </div>

      {filters?.hasLandArea ? (
        <div>
          <label
            htmlFor="flt-min-lt"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
          >
            Luas Tanah Minimal (m²)
          </label>
          <input
            id="flt-min-lt"
            name="min_lt"
            type="number"
            min={0}
            defaultValue={params.min_lt || ""}
            placeholder="Contoh: 90"
            className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
          />
        </div>
      ) : null}

      {filters?.hasBuildingArea ? (
        <div>
          <label
            htmlFor="flt-min-lb"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
          >
            Luas Bangunan Minimal (m²)
          </label>
          <input
            id="flt-min-lb"
            name="min_lb"
            type="number"
            min={0}
            defaultValue={params.min_lb || ""}
            placeholder="Contoh: 70"
            className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
          />
        </div>
      ) : null}

      {filters?.hasBedrooms ? (
        <div>
          <label
            htmlFor="flt-min-kt"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
          >
            Jumlah Kamar Tidur Minimal
          </label>
          <select
            id="flt-min-kt"
            name="min_kt"
            defaultValue={params.min_kt || ""}
            className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
          >
            <option value="">Semua</option>
            <option value="2">2+ Kamar</option>
            <option value="3">3+ Kamar</option>
            <option value="4">4+ Kamar</option>
          </select>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 pt-2">
        <Button type="submit" variant="primary" className="w-full">
          Terapkan Filter
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          className="w-full"
        >
          Reset Filter
        </Button>
      </div>
    </Form>
  );
}

export default function KatalogPage() {
  const { result, params } = useLoaderData<typeof loader>();
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";
  const filters = result.data?.availableFilters ?? null;

  const handleReset = () => {
    setSearchParams({});
    setMobileFilterOpen(false);
  };

  const handleSortChange = (nextSort: string) => {
    const next = new URLSearchParams(params);
    if (nextSort) next.set("sort", nextSort);
    else next.delete("sort");
    next.delete("page");
    setSearchParams(next);
  };

  const handleModeTab = (nextTujuan: string) => {
    const next = new URLSearchParams(params);
    if (nextTujuan) next.set("tujuan", nextTujuan);
    else next.delete("tujuan");
    next.delete("page");
    setSearchParams(next);
  };

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(params);
    if (nextPage > 1) next.set("page", String(nextPage));
    else next.delete("page");
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="pb-16">
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              Katalog Listing Terkurasi
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-petrol sm:text-4xl">
              Katalog Properti Dijual & Disewa
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-petrol-muted">
              Saring daftar properti berdasarkan tujuan transaksi, lokasi, tipe,
              dan rentang harga yang sesuai kebutuhan Anda.
            </p>
          </div>

          {/* Mode Tabs (matching FigCraft Frame 11) */}
          <div
            role="tablist"
            aria-label="Filter status jual atau sewa"
            className="inline-flex shrink-0 rounded-lg border border-seafoam/60 bg-surface p-1"
          >
            {[
              { value: "", label: "Semua" },
              { value: "jual", label: "Dijual" },
              { value: "sewa", label: "Disewa" },
            ].map((tab) => {
              const active = (params.tujuan || "") === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleModeTab(tab.value)}
                  className={`min-h-11 rounded-md px-4 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-petrol text-white"
                      : "text-petrol-muted hover:text-petrol"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Desktop Filter Sidebar */}
          <aside
            aria-label="Filter Katalog Properti"
            className="hidden w-72 shrink-0 rounded-lg border border-seafoam/50 bg-surface p-6 lg:block"
          >
            <h2 className="mb-4 font-serif text-xl font-medium text-petrol">
              Filter Pencarian
            </h2>
            <FilterFields
              params={params}
              filters={filters}
              onReset={handleReset}
            />
          </aside>

          {/* Listing Column */}
          <div className="min-w-0 flex-1">
            {/* Result Count, Mobile Filter Trigger, Sort */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Dialog.Root
                  open={mobileFilterOpen}
                  onOpenChange={setMobileFilterOpen}
                >
                  <Dialog.Trigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="lg:hidden"
                    >
                      <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
                      Filter
                    </Button>
                  </Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-50 bg-petrol-dark/40" />
                    <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-full max-w-xs flex-col overflow-y-auto bg-surface p-6 shadow-xl focus:outline-none">
                      <div className="mb-4 flex items-center justify-between border-b border-seafoam/40 pb-3">
                        <Dialog.Title className="font-serif text-lg font-medium text-petrol">
                          Filter Pencarian
                        </Dialog.Title>
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            aria-label="Tutup filter"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-petrol hover:bg-seafoam-soft"
                          >
                            <X aria-hidden="true" className="h-5 w-5" />
                          </button>
                        </Dialog.Close>
                      </div>
                      <Dialog.Description className="sr-only">
                        Filter daftar properti berdasarkan lokasi, tipe, dan harga
                      </Dialog.Description>
                      <FilterFields
                        params={params}
                        filters={filters}
                        onReset={handleReset}
                        onCloseMobile={() => setMobileFilterOpen(false)}
                      />
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>

                <p className="text-sm font-medium text-petrol-muted">
                  {result.data
                    ? `Menampilkan ${result.data.items.length} dari ${result.data.total} properti`
                    : "Katalog Properti"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="katalog-sort"
                  className="text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                >
                  Urutkan
                </label>
                <select
                  id="katalog-sort"
                  value={params.sort || "terbaru"}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="min-h-11 rounded border border-seafoam/60 bg-surface px-3 text-sm text-petrol"
                >
                  <option value="terbaru">Terbaru</option>
                  <option value="harga_asc">Harga Terendah</option>
                  <option value="harga_desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <PropertyGridSkeleton count={4} />
            ) : result.error ? (
              <ErrorState
                title="Gagal Memuat Katalog Properti"
                message={result.error}
                onRetry={() => revalidator.revalidate()}
              />
            ) : !result.data || result.data.items.length === 0 ? (
              <EmptyState
                title="Belum Ada Properti yang Cocok"
                description="Coba ubah atau reset filter pencarian Anda, atau hubungi tim Amanah Selaras Karya untuk membantu mencarikan properti sesuai kebutuhan."
                actionLabel="Reset Semua Filter"
                onAction={handleReset}
              />
            ) : (
              <div className="space-y-4">
                {result.data.isDummy ? (
                  <p
                    role="note"
                    className="rounded border border-seafoam/60 bg-seafoam-soft px-4 py-2.5 text-xs text-petrol"
                  >
                    <strong>Mode Pratinjau:</strong> Menampilkan data contoh
                    sementara. Listing asli dari WordPress CMS akan tampil
                    otomatis begitu dipublikasikan.
                  </p>
                ) : null}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {result.data.items.map((item) => (
                    <PropertyCard key={item.id} property={item} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {result.data.totalPages > 1 ? (
                  <nav
                    aria-label="Navigasi halaman katalog"
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-seafoam/40 pt-6"
                  >
                    <p className="text-xs font-medium text-petrol-muted">
                      Halaman {result.data.page} dari {result.data.totalPages}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={result.data.page <= 1}
                        onClick={() => handlePageChange(result.data!.page - 1)}
                      >
                        Sebelumnya
                      </Button>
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
                          className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded text-xs font-semibold transition-colors ${
                            pageNum === result.data!.page
                              ? "bg-petrol text-white"
                              : "border border-seafoam/60 bg-surface text-petrol hover:bg-seafoam-soft"
                          }`}
                        >
                          {pageNum}
                        </button>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={result.data.page >= result.data.totalPages}
                        onClick={() => handlePageChange(result.data!.page + 1)}
                      >
                        Berikutnya
                      </Button>
                    </div>
                  </nav>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
