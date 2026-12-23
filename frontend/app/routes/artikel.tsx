import { useState } from "react";
import { Link, useLoaderData, useOutletContext } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  MessageCircle,
  RotateCcw,
  Search,
} from "lucide-react";
import { fetchArticles, type BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import { SlidingTabs } from "~/components/sliding-tabs";
import { EmptyState } from "~/components/ui-states";

export function meta() {
  const title = "Artikel & Panduan Properti | Amanah Selaras Karya";
  const desc =
    "Tips membeli rumah, panduan pengajuan KPR, dan wawasan legalitas properti dari Amanah Selaras Karya.";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:image", content: "/images/ask-kavling.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

export async function loader() {
  return fetchArticles();
}

export default function ArtikelPage() {
  const { items, isSample } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [query, setQuery] = useState("");

  const categories = [
    "Semua",
    ...Array.from(new Set(items.map((a) => a.category).filter(Boolean))),
  ];

  const q = query.trim().toLowerCase();
  const filtered = items.filter((article) => {
    const matchCategory =
      activeCategory === "Semua" || article.category === activeCategory;
    const matchQuery =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  const hasFilter = activeCategory !== "Semua" || Boolean(q);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai panduan pembelian properti, legalitas, atau KPR."
  );

  const handleReset = () => {
    setActiveCategory("Semua");
    setQuery("");
  };

  return (
    <div className="overflow-x-clip bg-canvas">
      {/* 1. Centered Editorial Hero + Curved Architectural Showcase Window */}
      <section className="pb-4 pt-8 sm:pt-12">
        <div className="mx-auto mb-5 max-w-3xl px-5 text-center sm:mb-6 sm:px-6">
          <h1 className="text-balance leading-[1.06] text-ask-ink">
            <span className="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[60px]">
              Pusat Informasi
            </span>
            <span className="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">
              Artikel, Tips KPR & Wawasan Properti
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-ask-muted sm:text-sm">
            Panduan praktis sebelum membeli rumah, memeriksa legalitas SHM/AJB,
            hingga memilih properti hunian dan komersial secara cermat.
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

          <div className="relative h-56 w-full overflow-hidden sm:h-72 lg:h-[320px]">
            <img
              src="/images/ask-kavling.jpg"
              alt="Kawasan properti dan panduan edukasi PT Amanah Selaras Karya"
              width={1440}
              height={600}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-petrol-dark/35 via-ask-ink/30 to-ask-ink/60"
              aria-hidden="true"
            />
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20"
            style={{
              background:
                "linear-gradient(to top, #FFF7F5 0%, rgba(255,247,245,0.5) 45%, rgba(255,247,245,0) 100%)",
            }}
            aria-hidden="true"
          />
        </div>

        {/* 2. Floating Filter & Search Card */}
        <div className="relative z-20 mx-auto -mt-20 max-w-6xl px-4 sm:-mt-24 sm:px-6 lg:px-8">
          <div className="space-y-4 rounded-[24px] border border-[#EAE2DE] bg-surface p-4 shadow-xl shadow-ask-ink/8 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="no-scrollbar min-w-0 max-w-full overflow-x-auto pb-0.5">
                <SlidingTabs<string>
                  ariaLabel="Filter kategori artikel"
                  size="sm"
                  value={activeCategory}
                  onChange={setActiveCategory}
                  options={categories.map((cat) => ({ id: cat, label: cat }))}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hasFilter ? (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-crimson hover:bg-[#FFF0EF] ask-press"
                  >
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                ) : null}

                <Link
                  to="/kontak#faq"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-ask-border bg-canvas px-4 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
                >
                  <span>Lihat FAQ</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-petrol"
                  />
                </Link>
              </div>
            </div>

            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari artikel berdasarkan topik, mis. KPR, SHM, survei lokasi..."
                aria-label="Cari artikel properti"
                className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas pl-11 pr-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Articles Grid & Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-ask-muted sm:text-sm">
            Menampilkan{" "}
            <strong className="tabular-nums text-ask-ink">
              {filtered.length}
            </strong>{" "}
            dari{" "}
            <strong className="tabular-nums text-ask-ink">
              {items.length}
            </strong>{" "}
            artikel
            {activeCategory !== "Semua" ? (
              <>
                {" "}
                dalam kategori{" "}
                <strong className="text-petrol-dark">{activeCategory}</strong>
              </>
            ) : null}
          </p>
        </div>

        {isSample ? (
          <p
            role="note"
            className="mb-6 rounded-2xl border border-[#CFE4E2] bg-seafoam-soft px-4 py-3 text-xs text-petrol-dark"
          >
            <strong>Artikel Contoh Sementara:</strong> Menampilkan artikel
            edukasi contoh. Artikel resmi yang dipublikasikan melalui WordPress
            CMS akan menggantikan daftar ini secara otomatis.
          </p>
        ) : null}

        {filtered.length === 0 ? (
          <EmptyState
            title="Artikel Tidak Ditemukan"
            description="Belum ada artikel yang cocok dengan kata kunci atau kategori yang dipilih."
            actionLabel="Tampilkan Semua Artikel"
            onAction={handleReset}
          />
        ) : (
          <div
            key={`${activeCategory}-${q}`}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((article, idx) => (
              <article
                key={article.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
                className="group flex flex-col rounded-[22px] border border-[#EAE2DE] bg-surface p-2.5 ask-card-enter transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06]"
              >
                <Link
                  to={`/artikel/${article.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-seafoam-soft"
                  aria-label={`Baca artikel ${article.title}`}
                >
                  {article.coverUrl ? (
                    <img
                      src={article.coverUrl}
                      alt={article.title}
                      width={640}
                      height={400}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ask-muted">
                      <BookOpen aria-hidden="true" className="h-8 w-8" />
                      <span className="text-xs font-medium">
                        Sampul artikel
                      </span>
                    </div>
                  )}
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ask-ink/70 px-3 py-1 text-[11px] font-semibold text-white">
                    {article.category}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="mb-1 text-[11px] font-medium tabular-nums text-ask-muted">
                        {new Date(article.publishedAt).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </p>
                      <h2 className="font-display text-[17px] font-semibold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
                        <Link
                          to={`/artikel/${article.slug}`}
                          className="hover:underline focus-visible:underline"
                        >
                          {article.title}
                        </Link>
                      </h2>
                    </div>

                    <Link
                      to={`/artikel/${article.slug}`}
                      aria-label={`Buka artikel ${article.title}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ask-border text-ask-ink group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn"
                    >
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>

                  <p className="mt-2.5 flex-1 text-xs leading-relaxed text-ask-muted sm:text-sm">
                    {article.excerpt}
                  </p>

                  <div className="mt-4 border-t border-[#F0EAE7] pt-3">
                    <Link
                      to={`/artikel/${article.slug}`}
                      className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-petrol hover:text-petrol-dark"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 4. Deep-Teal Bottom CTA Banner (matching Katalog & Tentang Kami) */}
        <div className="relative mt-16 flex flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-petrol-dark p-8 text-white sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="mb-1 font-editorial text-2xl text-seafoam sm:text-3xl">
              Butuh Panduan Lebih Spesifik?
            </p>
            <h2 className="font-display text-xl font-bold leading-snug sm:text-2xl">
              Konsultasikan rencana beli, sewa, KPR, atau pengecekan legalitas
              bersama tim kami.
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
              to="/katalog"
              className="inline-flex min-h-12 items-center whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-5 text-xs font-semibold text-white hover:bg-white/25 ask-press"
            >
              Lihat Katalog Properti
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
