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
