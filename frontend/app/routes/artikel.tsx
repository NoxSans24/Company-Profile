import { useState } from "react";
import { Link, useLoaderData } from "react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { fetchArticles } from "~/lib/wp-api";
import { Reveal } from "~/components/ui/reveal";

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
  const [activeCategory, setActiveCategory] = useState("Semua");

  const categories = [
    "Semua",
    ...Array.from(new Set(items.map((a) => a.category).filter(Boolean))),
  ];

  const filtered =
    activeCategory === "Semua"
      ? items
      : items.filter((a) => a.category === activeCategory);

  return (
    <div className="pb-16">
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Artikel & Edukasi Properti
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-petrol sm:text-4xl">
            Tips Membeli Rumah, Panduan KPR & Wawasan Area
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-petrol-muted">
            Bacaan ringkas seputar survei lokasi, pemeriksaan legalitas, dan
            persiapan transaksi properti yang amanah dan transparan.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {isSample ? (
          <p
            role="note"
            className="mb-6 rounded border border-seafoam/60 bg-seafoam-soft px-4 py-2.5 text-xs text-petrol"
          >
            <strong>Artikel Contoh Sementara:</strong> Menampilkan artikel
            edukasi contoh. Artikel resmi yang dipublikasikan melalui menu{" "}
            <strong>Posts</strong> di WordPress CMS akan menggantikan daftar ini
            secara otomatis.
          </p>
        ) : null}

        {/* Category Filter Pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-11 rounded px-4 text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? "bg-petrol text-white"
                  : "border border-seafoam/60 bg-surface text-petrol hover:bg-seafoam-soft"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article, idx) => (
            <Reveal key={article.id} delay={idx * 0.04}>
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-seafoam/50 bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <Link
                  to={`/artikel/${article.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-seafoam-soft"
                >
                  {article.coverUrl ? (
                    <img
                      src={article.coverUrl}
                      alt={article.title}
                      width={640}
                      height={400}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-petrol-muted">
                      <BookOpen aria-hidden="true" className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded bg-petrol px-2.5 py-1 text-[11px] font-semibold text-white">
                    {article.category}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-petrol-muted">
                    {new Date(article.publishedAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <h2 className="mt-2 font-serif text-lg font-medium leading-snug text-petrol">
                    <Link
                      to={`/artikel/${article.slug}`}
                      className="hover:underline"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-petrol-muted">
                    {article.excerpt}
                  </p>
                  <div className="mt-auto pt-4">
                    <Link
                      to={`/artikel/${article.slug}`}
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-crimson hover:underline"
                    >
                      Baca Selengkapnya
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
