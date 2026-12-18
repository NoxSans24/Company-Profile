import { Link, useLoaderData, useOutletContext } from "react-router";
import { ArrowLeft } from "lucide-react";
import type { Route } from "./+types/artikel.$slug";
import { fetchArticleBySlug, type BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl, sanitizeRichHtml } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { ErrorState } from "~/components/ui-states";

export function meta({ data }: Route.MetaArgs) {
  const art = data?.result?.data;
  const title = art?.title
    ? `${art.title} | Amanah Selaras Karya`
    : "Artikel | Amanah Selaras Karya";
  const desc =
    art?.excerpt ||
    "Artikel dan panduan properti dari Amanah Selaras Karya.";
  const image = art?.coverUrl || "/images/hero-villa.jpg";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "article" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const result = await fetchArticleBySlug(params.slug);
  return { result };
}

export default function ArtikelDetailPage() {
  const { result } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();

  if (result.error || !result.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Artikel Tidak Ditemukan"
          message={result.error || "Artikel yang Anda cari belum tersedia."}
        />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link to="/artikel">Kembali ke Artikel</Link>
          </Button>
        </div>
      </div>
    );
  }

  const article = result.data;
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Amanah Selaras Karya, saya baru membaca artikel "${article.title}" dan ingin berkonsultasi mengenai properti.`
  );

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    ...(article.coverUrl ? { image: [article.coverUrl] } : {}),
    publisher: {
      "@type": "Organization",
      name: "Amanah Selaras Karya",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: "/" },
      { "@type": "ListItem", position: 2, name: "Artikel", item: "/artikel" },
      { "@type": "ListItem", position: 3, name: article.title },
    ],
  };

  return (
    <article className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/artikel"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-petrol-muted hover:text-petrol"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Kembali ke Daftar Artikel
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-petrol-muted">
            <span className="rounded bg-petrol px-2.5 py-1 font-semibold text-white">
              {article.category}
            </span>
            <span>
              {new Date(article.publishedAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-medium leading-tight text-petrol sm:text-4xl">
            {article.title}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        {article.coverUrl ? (
          <div className="aspect-[16/9] overflow-hidden rounded-lg border border-seafoam/50 bg-seafoam-soft">
            <img
              src={article.coverUrl}
              alt={article.title}
              width={960}
              height={540}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}

        <div
          className="prose max-w-none space-y-4 rounded-lg border border-seafoam/50 bg-surface p-6 text-sm leading-relaxed text-petrol-muted sm:p-8"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichHtml(article.content),
          }}
        />

        <div className="flex flex-col justify-between gap-4 rounded-lg border border-seafoam/60 bg-seafoam-soft p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-medium text-petrol">
              Butuh pendampingan langsung?
            </h2>
            <p className="mt-1 text-sm text-petrol-muted">
              Diskusikan kebutuhan pembelian, sewa, atau titip jual properti
              Anda bersama tim kami.
            </p>
          </div>
          {waUrl ? (
            <Button asChild variant="primary">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                Konsultasi via WhatsApp
              </a>
            </Button>
          ) : (
            <Button asChild variant="primary">
              <Link to="/kontak">Hubungi Tim Kami</Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
