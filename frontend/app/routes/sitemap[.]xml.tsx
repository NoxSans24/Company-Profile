import type { Route } from "./+types/sitemap[.]xml";
import { fetchArticles, fetchProperties } from "~/lib/wp-api";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function loader({ request }: Route.LoaderArgs) {
  const origin = new URL(request.url).origin;

  const [propsRes, articlesRes] = await Promise.all([
    fetchProperties({ per_page: "48", page: "1", sort: "terbaru" }),
    fetchArticles(),
  ]);
  const propertyItems = [];
  if (propsRes.data && !propsRes.data.isDummy) {
    propertyItems.push(...propsRes.data.items);
    const totalPages = Math.min(50, propsRes.data.totalPages || 1);
    for (let page = 2; page <= totalPages; page++) {
      const next = await fetchProperties({
        per_page: "48",
        page: String(page),
        sort: "terbaru",
      });
      if (!next.data) break;
      propertyItems.push(...next.data.items);
    }
  }

  const staticPaths = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/katalog", priority: "0.9", changefreq: "daily" },
    { path: "/titip-jual", priority: "0.8", changefreq: "weekly" },
    { path: "/tentang-kami", priority: "0.7", changefreq: "monthly" },
    { path: "/artikel", priority: "0.8", changefreq: "weekly" },
    { path: "/kontak", priority: "0.8", changefreq: "monthly" },
  ];

  const entries: string[] = staticPaths.map(
    (item) =>
      `  <url>\n    <loc>${escapeXml(`${origin}${item.path}`)}</loc>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
  );

  for (const prop of propertyItems) {
    const lastmod = prop.updatedAt
      ? `\n    <lastmod>${escapeXml(prop.updatedAt)}</lastmod>`
      : "";
    entries.push(
      `  <url>\n    <loc>${escapeXml(`${origin}/properti/${prop.slug}`)}</loc>${lastmod}\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    );
  }

  if (!articlesRes.isSample) {
    for (const art of articlesRes.items) {
      const lastmod = art.publishedAt
        ? `\n    <lastmod>${escapeXml(art.publishedAt)}</lastmod>`
        : "";
      entries.push(
        `  <url>\n    <loc>${escapeXml(`${origin}/artikel/${art.slug}`)}</loc>${lastmod}\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
