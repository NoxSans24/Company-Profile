import { Link, data, useLoaderData, useOutletContext } from "react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import type { Route } from "./+types/artikel.$slug";
import { fetchArticleBySlug, type BusinessSettings } from "~/lib/wp-api";
import {
  buildWhatsAppUrl,
  formatDateSafe,
  safeJsonLd,
  sanitizeRichHtml,
} from "~/lib/utils";
import { ErrorState } from "~/components/ui-states";

export function meta({ data }: Route.MetaArgs) {
  const art = data?.result?.data;
  const title = art?.title
    ? `${art.title} | Amanah Selaras Karya`
    : "Artikel | Amanah Selaras Karya";
  const desc =
    art?.excerpt || "Artikel dan panduan properti dari Amanah Selaras Karya.";
  const image = art?.coverUrl || "/images/ask-hero.jpg";
  return [
    { title },
    { name: "description", content: desc },
    ...(art ? [] : [{ name: "robots", content: "noindex" }]),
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
  return result.data && !result.error
    ? { result }
    : data({ result }, { status: 404 });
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
          <Link
            to="/artikel"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ask-border bg-surface px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Kembali ke Artikel</span>
          </Link>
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
      name: "PT Amanah Selaras Karya",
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
    <article className="bg-canvas pb-16 pt-8 sm:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div>
          <Link
            to="/artikel"
            className="group inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-petrol hover:text-petrol-dark"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ask-border bg-surface group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>Kembali ke Daftar Artikel</span>
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-ask-muted">
            <span className="rounded-full bg-seafoam-soft px-3 py-1 font-semibold text-petrol-dark">
              {article.category}
            </span>
            <span>
              {formatDateSafe(article.publishedAt, {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-ask-ink sm:text-4xl">
            {article.title}
          </h1>
        </div>

        {article.coverUrl ? (
          <div className="aspect-[16/9] overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-seafoam-soft shadow-sm">
            <img
              src={article.coverUrl}
              alt={article.title}
              width={960}
              height={540}
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}

        <div
          className="prose max-w-none space-y-4 rounded-[26px] border border-[#EAE2DE] bg-surface p-6 text-sm leading-[1.85] text-[#364D56] sm:p-10 sm:text-base"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichHtml(article.content),
          }}
        />

        <div className="flex flex-col justify-between gap-5 rounded-[28px] bg-petrol-dark p-7 text-white sm:flex-row sm:items-center sm:p-9">
          <div>
            <p className="font-editorial text-2xl text-seafoam">
              Konsultasi Lanjutan
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold sm:text-2xl">
              Masih memiliki pertanyaan terkait topik ini?
            </h2>
            <p className="mt-1.5 text-xs text-white/80 sm:text-sm">
              Diskusikan kebutuhan pembelian, sewa, KPR, atau titip jual
              properti bersama tim kami.
            </p>
          </div>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              <span>Tanya Tim Kami via WA</span>
            </a>
          ) : (
            <Link
              to="/kontak"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
            >
              Hubungi Tim Kami
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
