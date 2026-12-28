import type { ApiResult } from "~/lib/wp-api";

/** Demo mode serves a frozen copy of the public WordPress data (see scripts/snapshot-wp.mjs). */
export function isDemoMode(): boolean {
  const server =
    typeof process !== "undefined" ? process.env.DEMO_SNAPSHOT : undefined;
  return server === "1" || import.meta.env.VITE_DEMO_SNAPSHOT === "1";
}

const ok = <T>(data: unknown): ApiResult<T> => ({ data: data as T, error: null });
const notFound = <T>(msg: string): ApiResult<T> => ({ data: null, error: msg });

export async function demoResponse<T>(path: string): Promise<ApiResult<T>> {
  const snap = (await import("~/lib/demo-snapshot.json")).default;
  const url = new URL(path, "http://demo.local");
  const segs = url.pathname.split("/").filter(Boolean);

  if (segs[0] === "settings") {
    return ok<T>({ ...snap.settings, siteContent: snap.settings.siteContent });
  }
  if (segs[0] === "faqs") return ok<T>({ items: snap.faqs });
  if (segs[0] === "articles") {
    if (!segs[1]) {
      return ok<T>({
        items: snap.articles,
        total: snap.articles.length,
        page: 1,
        totalPages: 1,
      });
    }
    const slug = decodeURIComponent(segs[1]);
    const found = snap.articles.find((a) => a.slug === slug);
    return found ? ok<T>(found) : notFound<T>("Artikel tidak ditemukan.");
  }
  if (segs[0] === "properties") {
    if (segs[1]) {
      const slug = decodeURIComponent(segs[1]);
      const found = snap.properties.find((p) => p.slug === slug);
      return found ? ok<T>(found) : notFound<T>("Properti tidak ditemukan.");
    }
    return ok<T>(filterProperties(snap.properties, url.searchParams));
  }
  return notFound<T>("Endpoint demo tidak tersedia.");
}

type Prop = {
  tujuan: string;
  tipe: string;
  lokasi: string;
  harga: number | null;
  luasTanah: number | null;
  luasBangunan: number | null;
  kamarTidur: number | null;
  unggulan: boolean;
  title: string;
  description: string;
  updatedAt: string;
};

function filterProperties<P extends Prop>(all: P[], q: URLSearchParams) {
  let list = [...all];
  const num = (k: string) => Number(q.get(k)) || 0;
  const tujuan = q.get("tujuan");
  if (tujuan === "jual" || tujuan === "sewa") list = list.filter((p) => p.tujuan === tujuan);
  if (q.get("tipe")) list = list.filter((p) => p.tipe === q.get("tipe"));
  if (q.get("lokasi")) {
    const s = q.get("lokasi")!.toLowerCase();
    list = list.filter((p) => p.lokasi.toLowerCase().includes(s));
  }
  if (q.get("search")) {
    const s = q.get("search")!.toLowerCase();
    list = list.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(s));
  }
  if (num("min_harga")) list = list.filter((p) => (p.harga ?? 0) >= num("min_harga"));
  if (num("max_harga")) list = list.filter((p) => (p.harga ?? 0) <= num("max_harga"));
  if (num("min_lt")) list = list.filter((p) => (p.luasTanah ?? 0) >= num("min_lt"));
  if (num("min_lb")) list = list.filter((p) => (p.luasBangunan ?? 0) >= num("min_lb"));
  if (num("min_kt")) list = list.filter((p) => (p.kamarTidur ?? 0) >= num("min_kt"));
  if (q.get("unggulan") === "1" || q.get("unggulan") === "true") list = list.filter((p) => p.unggulan);

  const sort = q.get("sort");
  if (sort === "harga_asc") {
    list.sort((a, b) => {
      const pa = a.harga && a.harga > 0 ? a.harga : Number.POSITIVE_INFINITY;
      const pb = b.harga && b.harga > 0 ? b.harga : Number.POSITIVE_INFINITY;
      return pa - pb;
    });
  } else if (sort === "harga_desc") list.sort((a, b) => (b.harga ?? 0) - (a.harga ?? 0));
  else list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const perPage = Math.min(48, Math.max(1, num("per_page") || 12));
  const page = Math.max(1, num("page") || 1);
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));

  return {
    items: list.slice((page - 1) * perPage, page * perPage),
    total: list.length,
    page,
    totalPages,
    availableFilters: {
      locations: Array.from(new Set(all.map((p) => p.lokasi).filter(Boolean))),
      types: Array.from(new Set(all.map((p) => p.tipe).filter(Boolean))),
      hasLandArea: all.some((p) => (p.luasTanah ?? 0) > 0),
      hasBuildingArea: all.some((p) => (p.luasBangunan ?? 0) > 0),
      hasBedrooms: all.some((p) => (p.kamarTidur ?? 0) > 0),
    },
  };
}
