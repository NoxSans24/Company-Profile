import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  calculateKprMonthly,
  formatRupiah,
  propertyTypeLabel,
  sanitizeRichHtml,
} from "../utils";
import { surveiSchema, titipJualSchema } from "../validation";
import { queryDummyProperties } from "../dummy-data";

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

describe("HTML Sanitizer Edge Cases", () => {
  it("strips iframe, style, and data: URI vectors", () => {
    const dirty =
      '<iframe src="https://evil.test"></iframe><style>body{display:none}</style><a href="data:text/html,<script>alert(1)</script>">link</a><p>Bersih</p>';
    const clean = sanitizeRichHtml(dirty);
    expect(clean).toContain("<p>Bersih</p>");
    expect(clean).not.toContain("<iframe");
    expect(clean).not.toContain("<style");
    expect(clean).not.toContain("data:text/html");
  });
});
