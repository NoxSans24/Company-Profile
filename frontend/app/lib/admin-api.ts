import {
  getClientApiBase,
  getWpBaseUrl,
  type ArticleItem,
  type BusinessSettings,
  type FaqItem,
  type PropertyItem,
  type TestimonialItem,
} from "~/lib/wp-api";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role?: string;
  canManage?: boolean;
  isPreview?: boolean;
}

export interface AdminTrashItem {
  id: number;
  type: "properti" | "artikel" | "faq";
  title: string;
  trashedAt: string;
}

export interface AdminActivityItem {
  action: string;
  detail: string;
  user: string;
  login: string;
  at: string;
}

export interface AdminManagedUser {
  id: number;
  name: string;
  email: string;
  login: string;
  role: string;
  isSelf?: boolean;
}

export interface AdminInquiry {
  id: number;
  title: string;
  content: string;
  status: "baru" | "dihubungi" | "terjadwal" | "selesai" | string;
  createdAt: string;
}

export interface SiteContentData {
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  heroImageUrl: string;
  featuredPropertyId: string;
  aboutIntro: string;
  vision: string;
  aboutImageUrl: string;
  testimonials: TestimonialItem[];
  footerDescription: string;
  copyrightText: string;
}

const TOKEN_KEY = "ask_admin_token";
const USER_KEY = "ask_admin_user";

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function getAdminUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function saveAdminSession(token: string, user: AdminUser) {
  // Session-scoped storage: closing the tab drops the bearer token; legacy localStorage is cleaned up.
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.setItem(TOKEN_KEY, token);
  window.sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAdminSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
}

export function isPreviewSession(): boolean {
  return getAdminToken() === "PREVIEW_MODE";
}

async function adminFetch<T>(
  path: string,
  init?: RequestInit
): Promise<{ data: T | null; error: string | null; status?: number }> {
  const endpoint =
    typeof window !== "undefined"
      ? `${getClientApiBase()}${path}`
      : `${getWpBaseUrl()}/wp-json/ask/v1${path}`;
  const token = getAdminToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(endpoint, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token && token !== "PREVIEW_MODE"
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...(init?.headers ?? {}),
      },
    });

    let json: (T & { error?: string; message?: string }) | null = null;
    try {
      json = (await res.json()) as T & { error?: string; message?: string };
    } catch {
      json = null;
    }

    if (!res.ok) {
      if (res.status === 401 && path !== "/admin/login") {
        clearAdminSession();
      }
      return {
        data: null,
        status: res.status,
        error:
          json?.error || json?.message || `Permintaan gagal (${res.status})`,
      };
    }
    return { data: json, error: null, status: res.status };
  } catch {
    return {
      data: null,
      error: "Tidak dapat terhubung ke server WordPress.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function adminVerifySession(): Promise<boolean> {
  if (isPreviewSession()) return true;
  if (!getAdminToken()) return false;
  const res = await adminFetch<AdminUser>("/admin/me");
  if (res.data) {
    const token = getAdminToken();
    if (token) saveAdminSession(token, res.data);
    return true;
  }
  if (res.status === 401 || res.status === 403) {
    clearAdminSession();
  }
  return false;
}

export async function adminLogin(username: string, password: string) {
  return adminFetch<{ token: string; user: AdminUser }>("/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function adminLogout() {
  if (!isPreviewSession()) {
    await adminFetch("/admin/logout", { method: "POST" });
  }
  clearAdminSession();
}

export interface AdminStats {
  properties: number;
  featured: number;
  portfolioValue: number;
  inquiries: number | null;
  newInquiries: number | null;
  articles: number;
  faqs: number;
}

export async function adminGetStats(): Promise<{
  data: AdminStats | null;
  error: string | null;
}> {
  if (isPreviewSession()) {
    const { DUMMY_PROPERTIES } = await import("~/lib/dummy-data");
    return {
      data: {
        properties: DUMMY_PROPERTIES.length,
        featured: DUMMY_PROPERTIES.filter((p) => p.unggulan).length,
        portfolioValue: DUMMY_PROPERTIES.reduce(
          (acc, p) => acc + (p.harga ?? 0),
          0
        ),
        inquiries: PREVIEW_INQUIRIES.length,
        newInquiries: PREVIEW_INQUIRIES.filter((i) => i.status === "baru")
          .length,
        articles: 0,
        faqs: 0,
      },
      error: null,
    };
  }
  const res = await adminFetch<AdminStats>("/admin/stats");
  return { data: res.data, error: res.error };
}

export async function adminListProperties(): Promise<{
  items: PropertyItem[];
  error: string | null;
}> {
  if (isPreviewSession()) {
    const { DUMMY_PROPERTIES } = await import("~/lib/dummy-data");
    return { items: DUMMY_PROPERTIES, error: null };
  }
  const res = await adminFetch<{ items: PropertyItem[] }>("/admin/properties");
  if (res.data) return { items: res.data.items, error: null };
  return { items: [], error: res.error };
}

export async function adminGetProperty(id: string) {
  if (isPreviewSession()) {
    const { DUMMY_PROPERTIES } = await import("~/lib/dummy-data");
    const found = DUMMY_PROPERTIES.find((p) => String(p.id) === id) ?? null;
    return { data: found, error: found ? null : "Data contoh tidak ditemukan." };
  }
  return adminFetch<PropertyItem>(`/admin/properties/${id}`);
}

export async function adminSaveProperty(
  id: string | null,
  payload: Partial<PropertyItem>
) {
  if (isPreviewSession()) {
    return { data: payload as PropertyItem, error: null };
  }
  if (id && id !== "baru") {
    return adminFetch<PropertyItem>(`/admin/properties/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }
  return adminFetch<PropertyItem>("/admin/properties", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteProperty(id: number) {
  if (isPreviewSession()) return { data: { ok: true }, error: null };
  return adminFetch<{ ok: boolean }>(`/admin/properties/${id}`, {
    method: "DELETE",
  });
}

export const PREVIEW_INQUIRIES: AdminInquiry[] = [
  {
    id: 1,
    title: "[TITIP_JUAL] [CONTOH] Pemilik Ruko Bintaro",
    content:
      "Jenis: titip_jual\nNama: [CONTOH] Pemilik Aset\nWhatsApp: [CONTOH]\nLokasi: Bintaro Sektor 9\nTipe Properti: ruko\nTujuan: jual",
    status: "baru",
    createdAt: "2026-12-18T09:00:00+07:00",
  },
  {
    id: 2,
    title: "[SURVEI] [CONTOH] Calon Pembeli BSD",
    content:
      "Jenis: survei\nNama: [CONTOH] Calon Pembeli\nWhatsApp: [CONTOH]\nProperti: contoh-cluster-harmoni-residence\nCatatan: Ingin survei akhir pekan.",
    status: "terjadwal",
    createdAt: "2026-12-17T14:30:00+07:00",
  },
];

export async function adminListInquiries(): Promise<{
  items: AdminInquiry[];
  error: string | null;
}> {
  if (isPreviewSession()) {
    return { items: PREVIEW_INQUIRIES, error: null };
  }
  const res = await adminFetch<{ items: AdminInquiry[] }>("/admin/inquiries");
  if (res.data) return { items: res.data.items, error: null };
  return { items: [], error: res.error };
}

export async function adminUpdateInquiryStatus(id: number, status: string) {
  if (isPreviewSession()) return { data: { ok: true }, error: null };
  return adminFetch<{ ok: boolean }>(`/admin/inquiries/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  heroEyebrow: "Amanah Selaras Karya • Broker Properti",
  heroHeadline: "Temukan properti tepat dengan transaksi amanah",
  heroSubtitle:
    "Layanan jual, beli, sewa, dan perantara rumah tinggal, tanah kavling, ruko, apartemen, hingga properti komersial untuk keluarga maupun pelaku usaha.",
  heroCtaPrimary: "Cari Properti",
  heroCtaSecondary: "Titip Jual / Sewa Properti",
  heroImageUrl: "/images/ask-hero.jpg",
  featuredPropertyId: "",
  aboutIntro:
    "Amanah Selaras Karya adalah perusahaan jasa jual, beli, sewa, dan perantara (broker) properti untuk klien individu maupun pelaku usaha.",
  vision:
    "Menjadi mitra perantara properti yang dipercaya melalui proses transaksi yang amanah, transparan, dan terstruktur.",
  aboutImageUrl: "/images/ask-house-cluster.jpg",
  testimonials: [],
  footerDescription:
    "Jasa jual, beli, sewa, dan perantara properti dengan informasi transparan serta pendampingan transaksi dan legalitas.",
  copyrightText: "Amanah Selaras Karya. Hak Cipta Dilindungi.",
};

export async function adminGetContent(): Promise<{
  data: SiteContentData;
  error: string | null;
}> {
  if (isPreviewSession()) return { data: DEFAULT_SITE_CONTENT, error: null };
  const res = await adminFetch<Partial<SiteContentData>>("/admin/content");
  return {
    data: { ...DEFAULT_SITE_CONTENT, ...(res.data ?? {}) },
    error: res.error,
  };
}

export async function adminSaveContent(payload: SiteContentData) {
  if (isPreviewSession()) return { data: payload, error: null };
  return adminFetch<SiteContentData>("/admin/content", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function adminSaveSettings(payload: Partial<BusinessSettings>) {
  if (isPreviewSession()) return { data: payload, error: null };
  return adminFetch<BusinessSettings>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function adminUploadMedia(
  file: File
): Promise<{ data: { id: number; url: string } | null; error: string | null }> {
  if (isPreviewSession()) {
    return {
      data: null,
      error: "Unggah foto membutuhkan login WordPress aktif (bukan Mode Pratinjau).",
    };
  }
  const token = getAdminToken();
  const body = new FormData();
  body.append("file", file);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${getClientApiBase()}/admin/media`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(token && token !== "PREVIEW_MODE"
          ? { Authorization: `Bearer ${token}` }
          : {}),
      },
      body,
    });
    let json: {
      id?: number;
      url?: string;
      error?: string;
      message?: string;
    } | null = null;
    try {
      json = (await res.json()) as {
        id?: number;
        url?: string;
        error?: string;
        message?: string;
      };
    } catch {
      json = null;
    }
    if (res.status === 401) {
      clearAdminSession();
    }
    if (!res.ok || !json?.url) {
      return {
        data: null,
        error: json?.error || json?.message || `Unggah gagal (${res.status})`,
      };
    }
    return { data: { id: json.id ?? 0, url: json.url }, error: null };
  } catch {
    return { data: null, error: "Tidak dapat terhubung ke server WordPress." };
  } finally {
    clearTimeout(timer);
  }
}

export async function adminListFaqs(): Promise<{
  items: FaqItem[];
  error: string | null;
}> {
  if (isPreviewSession()) return { items: [], error: null };
  const res = await adminFetch<{ items: FaqItem[] }>("/admin/faqs");
  return { items: res.data?.items ?? [], error: res.error };
}

export async function adminCreateFaq(payload: {
  question: string;
  answer: string;
  category: string;
}) {
  if (isPreviewSession()) {
    return {
      data: { id: Date.now(), ...payload },
      error: null,
    };
  }
  return adminFetch<FaqItem>("/admin/faqs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteFaq(id: number) {
  if (isPreviewSession()) return { data: { ok: true }, error: null };
  return adminFetch<{ ok: boolean }>(`/admin/faqs/${id}`, {
    method: "DELETE",
  });
}

export async function adminListArticles(): Promise<{
  items: ArticleItem[];
  error: string | null;
}> {
  if (isPreviewSession()) return { items: [], error: null };
  const res = await adminFetch<{ items: ArticleItem[] }>("/admin/articles");
  return { items: res.data?.items ?? [], error: res.error };
}

export async function adminSaveArticle(
  id: number | null,
  payload: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
    coverUrl: string;
  }
) {
  if (isPreviewSession()) {
    return {
      data: {
        id: id ?? Date.now(),
        slug: "contoh-artikel",
        publishedAt: new Date().toISOString(),
        ...payload,
      } as ArticleItem,
      error: null,
    };
  }
  if (id) {
    return adminFetch<ArticleItem>(`/admin/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }
  return adminFetch<ArticleItem>("/admin/articles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteArticle(id: number) {
  if (isPreviewSession()) return { data: { ok: true }, error: null };
  return adminFetch<{ ok: boolean }>(`/admin/articles/${id}`, {
    method: "DELETE",
  });
}

const PREVIEW_READONLY_ERROR =
  "Tidak tersedia dalam Mode Pratinjau. Masuk dengan akun WordPress untuk mengubah data.";

export async function adminChangePassword(
  currentPassword: string,
  newPassword: string
) {
  if (isPreviewSession()) {
    return { data: null, error: PREVIEW_READONLY_ERROR };
  }
  return adminFetch<{ ok: boolean }>("/admin/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function adminListTrash(): Promise<{
  items: AdminTrashItem[];
  error: string | null;
}> {
  if (isPreviewSession()) return { items: [], error: null };
  const res = await adminFetch<{ items: AdminTrashItem[] }>("/admin/trash");
  return { items: res.data?.items ?? [], error: res.error };
}

export async function adminRestoreTrashItem(item: {
  id: number;
  type: AdminTrashItem["type"];
}) {
  if (isPreviewSession()) return { data: null, error: PREVIEW_READONLY_ERROR };
  return adminFetch<{ ok: boolean }>("/admin/trash/restore", {
    method: "POST",
    body: JSON.stringify(item),
  });
}

export async function adminDeleteTrashItem(item: {
  id: number;
  type: AdminTrashItem["type"];
}) {
  if (isPreviewSession()) return { data: null, error: PREVIEW_READONLY_ERROR };
  return adminFetch<{ ok: boolean }>("/admin/trash/delete", {
    method: "POST",
    body: JSON.stringify(item),
  });
}

export async function adminListActivity(): Promise<{
  items: AdminActivityItem[];
  error: string | null;
}> {
  if (isPreviewSession()) return { items: [], error: null };
  const res = await adminFetch<{ items: AdminActivityItem[] }>(
    "/admin/activity"
  );
  return { items: res.data?.items ?? [], error: res.error };
}

export async function adminListUsers(): Promise<{
  items: AdminManagedUser[];
  roles: string[];
  error: string | null;
}> {
  if (isPreviewSession()) {
    return {
      items: [
        {
          id: 0,
          name: "Admin Pratinjau",
          email: "preview@contoh.id",
          login: "preview",
          role: "administrator",
          isSelf: true,
        },
      ],
      roles: ["administrator", "editor"],
      error: null,
    };
  }
  const res = await adminFetch<{ items: AdminManagedUser[]; roles: string[] }>(
    "/admin/users"
  );
  return {
    items: res.data?.items ?? [],
    roles: res.data?.roles ?? [],
    error: res.error,
  };
}

export async function adminCreateUser(payload: {
  name: string;
  email: string;
  password: string;
  role: string;
}) {
  if (isPreviewSession()) return { data: null, error: PREVIEW_READONLY_ERROR };
  return adminFetch<AdminManagedUser>("/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateUserRole(id: number, role: string) {
  if (isPreviewSession()) return { data: null, error: PREVIEW_READONLY_ERROR };
  return adminFetch<AdminManagedUser>(`/admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify({ role }),
  });
}

export async function adminDeleteUser(id: number) {
  if (isPreviewSession()) return { data: null, error: PREVIEW_READONLY_ERROR };
  return adminFetch<{ ok: boolean }>(`/admin/users/${id}`, {
    method: "DELETE",
  });
}
