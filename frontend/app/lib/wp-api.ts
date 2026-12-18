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

export interface SiteContentSettings {
  heroEyebrow?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  aboutIntro?: string;
  vision?: string;
}

export interface BusinessSettings {
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  email: string;
  address: string;
  officeHours: string;
  privacyNotice: string;
  siteContent?: SiteContentSettings;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

export function getWpBaseUrl(): string {
  const fromProcess =
    typeof process !== "undefined" ? process.env.WP_API_URL : undefined;
  const fromVite = import.meta.env.VITE_WP_API_URL as string | undefined;
  return (fromProcess || fromVite || "").replace(/\/+$/, "");
}

const DEFAULT_SETTINGS: BusinessSettings = {
  whatsappNumber: "",
  whatsappDefaultMessage:
    "Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan properti.",
  email: "",
  address: "",
  officeHours: "",
  privacyNotice:
    "Data Anda hanya digunakan oleh tim Amanah Selaras Karya untuk menindaklanjuti konsultasi, jadwal survei, atau pemasaran properti yang Anda ajukan.",
};

async function fetchWpJson<T>(
  path: string,
  init?: RequestInit
): Promise<ApiResult<T>> {
  const base = getWpBaseUrl();
  if (!base) {
    return {
      data: null,
      error:
        "URL API WordPress belum dikonfigurasi (set WP_API_URL / VITE_WP_API_URL pada file .env).",
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${base}/wp-json/ask/v1${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
    clearTimeout(timer);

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
  const query = qs.toString();
  const res = await fetchWpJson<PropertyListResponse>(
    `/properties${query ? `?${query}` : ""}`
  );
  if (res.data && res.data.items.length > 0) {
    return res;
  }
  const { queryDummyProperties } = await import("~/lib/dummy-data");
  return { data: queryDummyProperties(params), error: null };
}

export async function fetchPropertyBySlug(
  slug: string
): Promise<ApiResult<PropertyItem>> {
  const res = await fetchWpJson<PropertyItem>(
    `/properties/${encodeURIComponent(slug)}`
  );
  if (res.data) return res;
  const { DUMMY_PROPERTIES } = await import("~/lib/dummy-data");
  const found = DUMMY_PROPERTIES.find((p) => p.slug === slug) ?? null;
  if (found) return { data: found, error: null };
  return res;
}

export async function fetchFaqs(): Promise<ApiResult<{ items: FaqItem[] }>> {
  return fetchWpJson<{ items: FaqItem[] }>("/faqs");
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
