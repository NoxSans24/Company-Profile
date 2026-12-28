import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildPropertyInquiryUrl,
  buildWhatsAppUrl,
  calculateKprMonthly,
  escapeCsvCell,
  formatDateSafe,
  formatPropertyDate,
  formatRupiah,
  htmlToEditableText,
  propertyTypeLabel,
  resolvePropertyWhatsAppNumber,
  safeJsonLd,
  sanitizeMapsEmbedUrl,
  sanitizeRichHtml,
} from "../utils";
import { surveiSchema, titipJualSchema } from "../validation";
import { queryDummyProperties } from "../dummy-data";
import {
  adminVerifySession,
  clearAdminSession,
  getAdminToken,
  saveAdminSession,
} from "../admin-api";

describe("Currency Formatting (formatRupiah)", () => {
  it("returns fallback label for empty or non-positive amounts", () => {
    expect(formatRupiah(null)).toBe("Hubungi Agen");
    expect(formatRupiah(undefined)).toBe("Hubungi Agen");
    expect(formatRupiah(0)).toBe("Hubungi Agen");
  });

  it("formats millions and billions in Indonesian locale", () => {
    expect(formatRupiah(95_000_000)).toBe("Rp 95 Jt");
    expect(formatRupiah(1_450_000_000)).toBe("Rp 1,45 M");
    expect(formatRupiah(2_800_000_000)).toBe("Rp 2,8 M");
  });
});

describe("WhatsApp Utilities (buildWhatsAppUrl)", () => {
  it("sanitizes phone numbers and URL-encodes messages", () => {
    const url = buildWhatsAppUrl("+62 812-3456-7890", "Halo & Survei");
    expect(url).toBe("https://wa.me/6281234567890?text=Halo%20%26%20Survei");
  });

  it("returns null when phone has no digits", () => {
    expect(buildWhatsAppUrl("", "Halo")).toBeNull();
    expect(buildWhatsAppUrl("---", "Halo")).toBeNull();
  });
});

describe("Property Card Helpers", () => {
  it("formats property dates in Indonesian locale and ignores invalid values", () => {
    expect(formatPropertyDate("2026-12-18T07:01:41+00:00")).toBe("18 Des 2026");
    expect(formatPropertyDate("")).toBe("");
    expect(formatPropertyDate("bukan-tanggal")).toBe("");
  });

  it("builds a WhatsApp inquiry link with property context", () => {
    const url = buildPropertyInquiryUrl(
      "+62 812-3456-7890",
      "townhouse-bintaro",
      "Townhouse Bintaro"
    );
    expect(url).toContain("https://wa.me/6281234567890?text=");
    expect(decodeURIComponent(url!.split("?text=")[1])).toBe(
      "Halo Amanah Selaras Karya, saya tertarik dengan properti Townhouse Bintaro (townhouse-bintaro). Mohon informasi lebih lanjut."
    );
    expect(
      buildPropertyInquiryUrl("", "townhouse-bintaro", "Townhouse Bintaro")
    ).toBeNull();
  });
});

describe("Property Type Labels", () => {
  it("maps known codes and falls back gracefully", () => {
    expect(propertyTypeLabel("rumah_primary")).toBe("Rumah Primary");
    expect(propertyTypeLabel("ruko")).toBe("Ruko");
    expect(propertyTypeLabel("")).toBe("Properti");
  });
});

describe("KPR Calculation (calculateKprMonthly)", () => {
  it("calculates DP, loan principal, and monthly installment accurately", () => {
    const r15 = calculateKprMonthly(1_450_000_000, 20, 15, 7.5);
    expect(r15.dpAmount).toBe(290_000_000);
    expect(r15.loanPrincipal).toBe(1_160_000_000);
    expect(r15.estimatedMonthly).toBeGreaterThan(10_700_000);
    expect(r15.estimatedMonthly).toBeLessThan(10_800_000);

    const r20 = calculateKprMonthly(1_450_000_000, 20, 20, 7.5);
    expect(r20.estimatedMonthly).toBeLessThan(r15.estimatedMonthly);
  });

  it("handles zero interest rate and zero price safely", () => {
    const zeroRate = calculateKprMonthly(1_200_000_000, 0, 10, 0);
    expect(zeroRate.estimatedMonthly).toBe(10_000_000);

    const zeroPrice = calculateKprMonthly(0, 20, 15, 7.5);
    expect(zeroPrice.estimatedMonthly).toBe(0);
  });
});

describe("HTML Sanitizer (sanitizeRichHtml)", () => {
  it("preserves safe formatting and strips XSS vectors", () => {
    const dirty =
      '<p>Aman <strong>sekali</strong></p><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">klik</a>';
    const clean = sanitizeRichHtml(dirty);
    expect(clean).toContain("<p>Aman <strong>sekali</strong></p>");
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror=");
    expect(clean).not.toContain("javascript:");
  });
});

describe("Form Validation Schemas (Zod)", () => {
  it("accepts valid survei payload and rejects missing consent", () => {
    const ok = surveiSchema.safeParse({
      nama: "Budi Santoso",
      whatsapp: "081234567890",
      catatan: "Survei Sabtu",
      persetujuan: true,
    });
    expect(ok.success).toBe(true);

    const fail = surveiSchema.safeParse({
      nama: "B",
      whatsapp: "123",
      persetujuan: false,
    });
    expect(fail.success).toBe(false);
  });

  it("validates titip jual required fields", () => {
    const ok = titipJualSchema.safeParse({
      nama: "Hendra Pratama",
      whatsapp: "081298765432",
      lokasi: "Bintaro Sektor 9",
      tipe: "ruko",
      tujuan: "jual",
      persetujuan: true,
    });
    expect(ok.success).toBe(true);

    const bad = titipJualSchema.safeParse({
      nama: "Hendra",
      whatsapp: "081298765432",
      lokasi: "",
      tipe: "",
      tujuan: "jual",
      persetujuan: true,
    });
    expect(bad.success).toBe(false);
  });
});

describe("Catalog Filtering & Sorting (queryDummyProperties)", () => {
  it("filters by tujuan and sorts by ascending price", () => {
    const res = queryDummyProperties({ tujuan: "jual", sort: "harga_asc" });
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items.every((i) => i.tujuan === "jual")).toBe(true);
    for (let i = 1; i < res.items.length; i++) {
      expect(res.items[i].harga ?? 0).toBeGreaterThanOrEqual(
        res.items[i - 1].harga ?? 0
      );
    }
  });

  it("supports max_harga and min_lt filtering accurately", () => {
    const res = queryDummyProperties({
      max_harga: "2000000000",
      min_lt: "80",
    });
    expect(res.items.every((i) => (i.harga ?? 0) <= 2_000_000_000)).toBe(true);
    expect(res.items.every((i) => (i.luasTanah ?? 0) >= 80)).toBe(true);
  });
});

describe("Per-property WhatsApp Number (resolvePropertyWhatsAppNumber)", () => {
  it("prefers the property agent number and falls back to the office number", () => {
    expect(
      resolvePropertyWhatsAppNumber("6281234567890", "6281112345678")
    ).toBe("6281234567890");
    expect(resolvePropertyWhatsAppNumber("", "6281112345678")).toBe(
      "6281112345678"
    );
    expect(resolvePropertyWhatsAppNumber("   ", "6281112345678")).toBe(
      "6281112345678"
    );
    expect(resolvePropertyWhatsAppNumber(undefined, "6281112345678")).toBe(
      "6281112345678"
    );
  });
});

describe("HTML Sanitizer Edge Cases", () => {
  it("strips iframe, style, svg, meta, and unquoted/data: URI vectors", () => {
    const dirty =
      '<iframe src="https://evil.test"></iframe><style>body{display:none}</style><svg><a xlink:href="javascript:alert(1)">x</a></svg><meta http-equiv="refresh" content="0"><a href=javascript:alert(2)>unquoted</a><a href="data:text/html,<script>alert(1)</script>">link</a><p>Bersih</p>';
    const clean = sanitizeRichHtml(dirty);
    expect(clean).toContain("<p>Bersih</p>");
    expect(clean).not.toContain("<iframe");
    expect(clean).not.toContain("<style");
    expect(clean).not.toContain("<svg");
    expect(clean).not.toContain("<meta");
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("data:text/html");
  });
});

describe("CSV Export Sanitization (escapeCsvCell)", () => {
  it("neutralizes formula injection prefixes and escapes quotes/newlines", () => {
    expect(escapeCsvCell('=HYPERLINK("https://evil.test")')).toBe(
      `"'=HYPERLINK(""https://evil.test"")"`
    );
    expect(escapeCsvCell("+1+2")).toBe(`"'+1+2"`);
    expect(escapeCsvCell("-cmd")).toBe(`"'-cmd"`);
    expect(escapeCsvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(escapeCsvCell("Baris 1\nBaris 2")).toBe('"Baris 1 | Baris 2"');
  });
});

describe("Google Maps Embed Validation (sanitizeMapsEmbedUrl)", () => {
  it("accepts https Google Maps URLs and rejects non-https or external hosts", () => {
    expect(
      sanitizeMapsEmbedUrl(
        "https://maps.google.com/maps?q=BSD+City&output=embed"
      )
    ).toBe("https://maps.google.com/maps?q=BSD+City&output=embed");
    expect(
      sanitizeMapsEmbedUrl("https://www.google.com/maps/embed?pb=123")
    ).toBe("https://www.google.com/maps/embed?pb=123");
    expect(sanitizeMapsEmbedUrl("http://maps.google.com/maps")).toBeNull();
    expect(sanitizeMapsEmbedUrl("https://evil.example/embed")).toBeNull();
    expect(sanitizeMapsEmbedUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("HTML to Editable Text (htmlToEditableText)", () => {
  it("preserves paragraph breaks and line breaks cleanly", () => {
    const html = "<p>Paragraf satu.</p>\n<p>Paragraf dua<br/>baris baru.</p>";
    expect(htmlToEditableText(html)).toBe(
      "Paragraf satu.\n\nParagraf dua\nbaris baru."
    );
  });
});

describe("Admin Session Verification (401 auto-clear)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("clears stored token and returns false when /admin/me responds 401", async () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    };
    vi.stubGlobal("window", {
      localStorage: storage,
      sessionStorage: storage,
    });
    vi.stubEnv("WP_API_URL", "http://localhost:10011");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error: "Unauthorized" }),
      })
    );

    saveAdminSession("expired-token-123", {
      id: 1,
      name: "Admin",
      email: "admin@example.test",
    });
    expect(getAdminToken()).toBe("expired-token-123");

    const ok = await adminVerifySession();
    expect(ok).toBe(false);
    expect(getAdminToken()).toBeNull();
    clearAdminSession();
  });
});

describe("Audit hardening utilities", () => {
  it("escapes <, >, and & in safeJsonLd to block script breakout", () => {
    const out = safeJsonLd({ title: "</script><img src=x>&test" });
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c/script\\u003e");
    expect(out).toContain("\\u0026test");
  });

  it("clamps extreme KPR interest rates so monthly estimate never becomes NaN", () => {
    const res = calculateKprMonthly(1_000_000_000, 20, 25, 15000);
    expect(Number.isFinite(res.estimatedMonthly)).toBe(true);
    expect(res.estimatedMonthly).toBeGreaterThan(0);
  });

  it("decodes HTML entities in htmlToEditableText", () => {
    expect(htmlToEditableText("<p>Rumah &amp; Ruko &lt;200m&#178;&gt;</p>")).toBe(
      "Rumah & Ruko <200m²>"
    );
  });

  it("returns empty string from formatDateSafe for invalid dates", () => {
    expect(formatDateSafe("not-a-date")).toBe("");
    expect(formatDateSafe("")).toBe("");
    expect(formatDateSafe("2026-12-28T00:00:00Z")).toMatch(/2026/);
  });

  it("rejects non-/maps paths on www.google.com in sanitizeMapsEmbedUrl", () => {
    expect(sanitizeMapsEmbedUrl("https://www.google.com/url?q=https://evil.test")).toBeNull();
    expect(sanitizeMapsEmbedUrl("https://www.google.com/maps/embed?pb=123")).toBe(
      "https://www.google.com/maps/embed?pb=123"
    );
  });
});
