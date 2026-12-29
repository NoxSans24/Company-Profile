import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number | null | undefined): string {
  if (!amount || amount <= 0) return "Hubungi Agen";
  if (amount >= 1_000_000_000) {
    const val = (amount / 1_000_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 2,
    });
    return `Rp ${val} M`;
  }
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    });
    return `Rp ${val} Jt`;
  }
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function formatRentalPeriod(
  periode: string | null | undefined,
  variant: "slash" | "text" = "slash"
): string {
  const normalized = (periode || "tahun").toLowerCase();
  if (normalized === "bulan") {
    return variant === "text" ? "per bulan" : "/ bulan";
  }
  return variant === "text" ? "per tahun" : "/ tahun";
}

export function propertyTypeLabel(code: string): string {
  const map: Record<string, string> = {
    rumah_primary: "Rumah Primary",
    rumah_secondary: "Rumah Secondary",
    tanah_kavling: "Tanah Kavling",
    ruko: "Ruko",
    apartemen: "Apartemen",
    komersial: "Properti Komersial",
  };
  return map[code] || code || "Properti";
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const digits = phone.replace(/[^0-9]/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatPropertyDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export const DEFAULT_WHATSAPP_NUMBER = "6281112345678";

export function resolvePropertyWhatsAppNumber(
  propertyNumber: string | null | undefined,
  fallbackNumber: string
): string {
  return (
    propertyNumber?.trim() || fallbackNumber?.trim() || DEFAULT_WHATSAPP_NUMBER
  );
}

export function buildPropertyInquiryUrl(
  phone: string,
  slug: string,
  title: string
): string | null {
  return buildWhatsAppUrl(
    phone,
    `Halo Amanah Selaras Karya, saya tertarik dengan properti ${title} (${slug}). Mohon informasi lebih lanjut.`
  );
}

export function calculateKprMonthly(
  price: number,
  dpPercent: number,
  tenorYears: number,
  annualRatePercent: number
): { dpAmount: number; loanPrincipal: number; estimatedMonthly: number } {
  if (!price || price <= 0 || tenorYears <= 0) {
    return { dpAmount: 0, loanPrincipal: 0, estimatedMonthly: 0 };
  }
  const clampedDp = Math.min(90, Math.max(0, dpPercent));
  const dpAmount = Math.round((price * clampedDp) / 100);
  const loanPrincipal = Math.max(0, price - dpAmount);
  const totalMonths = tenorYears * 12;
  const monthlyRate = Math.min(50, Math.max(0, annualRatePercent)) / 100 / 12;

  if (loanPrincipal === 0) {
    return { dpAmount, loanPrincipal: 0, estimatedMonthly: 0 };
  }
  const rawMonthly =
    monthlyRate > 0
      ? (loanPrincipal *
          (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1)
      : loanPrincipal / totalMonths;
  const estimatedMonthly = Number.isFinite(rawMonthly) ? Math.round(rawMonthly) : 0;

  return { dpAmount, loanPrincipal, estimatedMonthly };
}

/**
 * Defense-in-depth HTML sanitizer for WordPress wp_kses_post rich text.
 * Strips dangerous tags, inline event handlers, and javascript:/data:/vbscript: URIs.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(
      /<\s*(script|iframe|object|embed|style|form|input|button|svg|math|base|meta|link)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
      ""
    )
    .replace(
      /<\s*(script|iframe|object|embed|style|form|input|button|svg|math|base|meta|link)\b[^>]*\/?>/gi,
      ""
    )
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /(href|src|xlink:href|formaction)\s*=\s*(?:"\s*(?:javascript|data|vbscript):[^"]*"|'\s*(?:javascript|data|vbscript):[^']*'|(?:javascript|data|vbscript):[^\s>]+)/gi,
      '$1="#"'
    );
}

/**
 * Validates that a Google Maps embed URL uses https and a Google Maps host.
 */
export function sanitizeMapsEmbedUrl(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== "maps.google.com" && host !== "www.google.com") return null;
    if (!parsed.pathname.startsWith("/maps")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Escapes a CSV cell and neutralizes spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const flat = String(value ?? "").replace(/\r?\n/g, " | ");
  const safe = /^[=+\-@\t\r]/.test(flat) ? `'${flat}` : flat;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Escapes JSON for safe embedding inside <script type="application/ld+json">.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/**
 * Formats an ISO date safely without ever returning "Invalid Date".
 */
export function formatDateSafe(
  raw: string | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", options);
}

/**
 * Converts WordPress HTML paragraphs/breaks into clean plain text for admin textareas.
 */
export function htmlToEditableText(html: string): string {
  if (!html) return "";
  const decoded = html
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff
        ? String.fromCodePoint(n)
        : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff
        ? String.fromCodePoint(n)
        : "";
    })
    .replace(/&amp;/gi, "&");
  return decoded.trim();
}
