import { demoResponse, isDemoMode } from "~/lib/demo-mode";

export interface PropertyImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface PropertyItem {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  tujuan: "jual" | "sewa" | string;
  periodeSewa?: "tahun" | "bulan" | string;
  status: "tersedia" | "terjual" | "tersewa" | string;
  tipe: string;
  harga: number | null;
  lokasi: string;
  luasTanah: number | null;
  luasBangunan: number | null;
  kamarTidur: number | null;
  kamarMandi: number | null;
  garasi: string;
  kondisi: string;
  legalitasTerverifikasi: string;
  fasilitas: string[];
  fasilitasSekitar: string[];
  petaEmbedUrl: string;
  unggulan: boolean;
  enableKpr?: boolean;
  brochureUrl?: string;
  whatsappNumber?: string;
  imageUrls?: string[];
  gallery: PropertyImage[];
  updatedAt: string;
}

export interface AvailableFilters {
  locations: string[];
  types: string[];
  hasLandArea: boolean;
  hasBuildingArea: boolean;
  hasBedrooms: boolean;
}

export interface PropertyListResponse {
  items: PropertyItem[];
  total: number;
  page: number;
  totalPages: number;
  isDummy?: boolean;
  availableFilters: AvailableFilters;
}

export interface TestimonialItem {
  name: string;
  role: string;
  quote: string;
  avatarUrl?: string;
  rating?: number;
  propertyImageUrl?: string;
  propertyLabel?: string;
  propertyTitle?: string;
  propertySlug?: string;
}

export interface SiteContentSettings {
  heroEyebrow?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  heroCtaPrimary?: string;
  heroCtaSecondary?: string;
  heroImageUrl?: string;
  featuredPropertyId?: string;
  aboutIntro?: string;
  vision?: string;
  aboutImageUrl?: string;
  testimonials?: TestimonialItem[];
  footerDescription?: string;
  copyrightText?: string;
}

export interface BusinessSettings {
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  email: string;
  address: string;
  officeHours: string;
  privacyNotice: string;
  instagramUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  logoUrl?: string;
  siteContent?: SiteContentSettings;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category?: string;
}

export interface ArticleItem {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverUrl: string;
  publishedAt: string;
  isExample?: boolean;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

export function getWpBaseUrl(): string {
  const fromProcess =
    typeof process !== "undefined" ? process.env.WP_API_URL : undefined;
  return (fromProcess || "").replace(/\/+$/, "");
}

export function getClientApiBase(): string {
  if (typeof window !== "undefined") {
    const wpRestUrl = (
      window as Window & { __ASK_WP_CONFIG__?: { restUrl?: string } }
    ).__ASK_WP_CONFIG__?.restUrl;
    if (wpRestUrl) {
      return wpRestUrl.replace(/\/+$/, "");
    }
  }
  return "/api/wp";
}

function hasWpRuntimeConfig(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as Window & { __ASK_WP_CONFIG__?: { restUrl?: string } })
      .__ASK_WP_CONFIG__?.restUrl
  );
}

function localFallbackAllowed(): boolean {
  return !getWpBaseUrl() && !hasWpRuntimeConfig() && !isDemoMode();
}

const DEFAULT_SETTINGS: BusinessSettings = {
  whatsappNumber: "",
  whatsappDefaultMessage:
    "Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan properti.",
  email: "",
  address: "",
  officeHours: "",
  privacyNotice:
    "Data Anda hanya digunakan untuk menindaklanjuti permintaan ini.",
};

async function fetchWpJson<T>(
  path: string,
  init?: RequestInit
): Promise<ApiResult<T>> {
  const method = (init?.method || "GET").toUpperCase();
  if (isDemoMode() && (method === "GET" || method === "HEAD")) {
    return demoResponse<T>(path);
  }

  const base = getWpBaseUrl();
  const endpoint =
    typeof window !== "undefined"
      ? `${getClientApiBase()}${path}`
      : base
        ? `${base}/wp-json/ask/v1${path}`
        : "";
  if (!endpoint) {
    return {
      data: null,
      error:
        "URL API WordPress belum dikonfigurasi (set WP_API_URL pada file .env).",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(endpoint, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });

    if (!res.ok) {
      let msg = `Permintaan gagal (${res.status}).`;
      try {
        const body = (await res.json()) as { error?: string; message?: string };
        if (body.error || body.message) msg = body.error || body.message || msg;
      } catch {
        // Keep HTTP fallback message
      }
      return { data: null, error: msg };
    }

    const json = (await res.json()) as T;
    return { data: json, error: null };
  } catch {
    return {
      data: null,
      error:
        "Tidak dapat terhubung ke server WordPress. Periksa koneksi jaringan atau status server CMS.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchBusinessSettings(): Promise<BusinessSettings> {
  const res = await fetchWpJson<BusinessSettings>("/settings");
  if (!res.data) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...res.data };
}

export async function fetchProperties(
  params: Record<string, string | undefined>
): Promise<ApiResult<PropertyListResponse>> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && v.trim() !== "") qs.set(k, v.trim());
  }
  if (localFallbackAllowed()) {
    const { queryDummyProperties } = await import("~/lib/dummy-data");
    return { data: queryDummyProperties(params), error: null };
  }

  const query = qs.toString();
  return fetchWpJson<PropertyListResponse>(
    `/properties${query ? `?${query}` : ""}`
  );
}

export async function fetchPropertyBySlug(
  slug: string
): Promise<ApiResult<PropertyItem>> {
  const res = await fetchWpJson<PropertyItem>(
    `/properties/${encodeURIComponent(slug)}`
  );
  if (res.data || !localFallbackAllowed()) return res;
  const { DUMMY_PROPERTIES } = await import("~/lib/dummy-data");
  const found = DUMMY_PROPERTIES.find((p) => p.slug === slug) ?? null;
  if (found) return { data: found, error: null };
  return res;
}

export async function fetchFaqs(): Promise<ApiResult<{ items: FaqItem[] }>> {
  return fetchWpJson<{ items: FaqItem[] }>("/faqs");
}

export const SAMPLE_ARTICLES: ArticleItem[] = [
  {
    id: 901,
    slug: "contoh-panduan-cek-legalitas-shm-ajb",
    title: "[CONTOH] Panduan Memeriksa Legalitas SHM & AJB Sebelum Membeli Rumah",
    excerpt:
      "Ringkasan langkah dasar memeriksa kecocokan sertifikat, IMB/PBG, dan pajak bumi bangunan agar transaksi properti lebih tenang.",
    content:
      "<p><em>Catatan: Ini adalah artikel contoh sementara hingga artikel resmi dipublikasikan melalui WordPress CMS.</em></p><p>Sebelum menandatangani perjanjian jual beli properti, pastikan kelengkapan dokumen dasar seperti Sertifikat Hak Milik (SHM) atau HGB, bukti pembayaran PBB tahun berjalan, serta kesesuaian identitas pemilik di sertifikat.</p><p>Tim Amanah Selaras Karya membantu mendampingi proses koordinasi verifikasi dokumen bersama notaris/PPAT sesuai ketentuan hukum yang berlaku.</p>",
    category: "Legalitas",
    coverUrl: "/images/about-interior.jpg",
    publishedAt: "2026-12-18T08:00:00+07:00",
    isExample: true,
  },
  {
    id: 902,
    slug: "contoh-persiapan-dokumen-pengajuan-kpr",
    title: "[CONTOH] Persiapan Dokumen Awal untuk Pengajuan KPR Rumah Pertama",
    excerpt:
      "Daftar berkas umum yang biasanya diminta bank rekanan saat calon pembeli mengajukan pembiayaan KPR.",
    content:
      "<p><em>Catatan: Ini adalah artikel contoh sementara hingga artikel resmi dipublikasikan melalui WordPress CMS.</em></p><p>Bagi keluarga muda atau pencari rumah pertama, menyiapkan dokumen identitas, bukti penghasilan, dan rekening koran sejak awal akan mempercepat proses evaluasi bank.</p><p>Persetujuan KPR sepenuhnya mengikuti hasil analisis dan ketentuan masing-masing bank. Anda dapat berkonsultasi dengan tim kami untuk memahami alur pemberkasannya.</p>",
    category: "Panduan KPR",
    coverUrl: "/images/hero-villa.jpg",
    publishedAt: "2026-12-16T08:00:00+07:00",
    isExample: true,
  },
  {
    id: 903,
    slug: "contoh-tips-survei-lokasi-properti",
    title: "[CONTOH] Checklist Praktis Saat Survei Lokasi Rumah atau Ruko",
    excerpt:
      "Hal-hal teknis yang perlu diamati langsung di lapangan, mulai dari akses jalan, pencahayaan, hingga kondisi bangunan.",
    content:
      "<p><em>Catatan: Ini adalah artikel contoh sementara hingga artikel resmi dipublikasikan melalui WordPress CMS.</em></p><p>Survei lokasi adalah tahap penting untuk memastikan kondisi fisik properti sesuai informasi penawaran. Perhatikan akses jalan di jam sibuk, saluran drainase, ventilasi udara, serta jarak ke fasilitas harian.</p><p>Jadwalkan survei bersama tim Amanah Selaras Karya agar Anda dapat melihat kondisi unit secara jujur dan berdiskusi langsung dengan pemilik.</p>",
    category: "Tips Membeli",
    coverUrl: "/images/property-1.jpg",
    publishedAt: "2026-12-14T08:00:00+07:00",
    isExample: true,
  },
];

export async function fetchArticles(): Promise<{
  items: ArticleItem[];
  isSample: boolean;
}> {
  const items: ArticleItem[] = [];
  for (let page = 1; page <= 20; page++) {
    const res = await fetchWpJson<{
      items: ArticleItem[];
      totalPages?: number;
    }>(`/articles?per_page=48&page=${page}`);
    if (!res.data) {
      if (page === 1 && localFallbackAllowed()) {
        return { items: SAMPLE_ARTICLES, isSample: true };
      }
      break;
    }
    items.push(...(res.data.items ?? []));
    if (page >= Math.max(1, res.data.totalPages ?? 1)) break;
  }
  return { items, isSample: false };
}

export async function fetchArticleBySlug(
  slug: string
): Promise<ApiResult<ArticleItem>> {
  const res = await fetchWpJson<ArticleItem>(
    `/articles/${encodeURIComponent(slug)}`
  );
  if (res.data || !localFallbackAllowed()) return res;
  const sample = SAMPLE_ARTICLES.find((a) => a.slug === slug) ?? null;
  if (sample) return { data: sample, error: null };
  return res;
}

export async function submitInquiry(payload: {
  jenis: "titip_jual" | "survei" | "kontak";
  nama: string;
  whatsapp: string;
  lokasi?: string;
  tipe?: string;
  tujuan?: string;
  propertiSlug?: string;
  catatan?: string;
  persetujuan: boolean;
  website?: string;
}): Promise<ApiResult<{ ok: boolean; id?: number; message: string }>> {
  return fetchWpJson<{ ok: boolean; id?: number; message: string }>(
    "/inquiries",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export async function submitNewsletter(
  email: string,
  website = ""
): Promise<ApiResult<{ ok: boolean; id?: number; message: string }>> {
  return fetchWpJson<{ ok: boolean; id?: number; message: string }>(
    "/inquiries",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jenis: "newsletter", email, website }),
    }
  );
}
