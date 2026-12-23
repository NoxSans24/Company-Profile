import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Bookmark, Building2 } from "lucide-react";
import type { PropertyItem } from "~/lib/wp-api";
import { formatRupiah, propertyTypeLabel } from "~/lib/utils";

interface PropertyCardProps {
  property: PropertyItem;
  saved?: boolean;
  onToggleSave?: (slug: string) => void;
  staggerIndex?: number;
}

export function PropertyCard({
  property,
  saved = false,
  onToggleSave,
  staggerIndex = 0,
}: PropertyCardProps) {
  const [popKey, setPopKey] = useState(0);
  const cover = property.gallery[0];

  const specs: string[] = [];
  if (property.luasTanah) specs.push(`LT ${property.luasTanah} m²`);
  if (property.luasBangunan) specs.push(`LB ${property.luasBangunan} m²`);
  if (property.kamarTidur) specs.push(`${property.kamarTidur} KT`);

  const statusText = property.tujuan === "sewa" ? "Disewa" : "Dijual";
  const legalLabel = property.legalitasTerverifikasi
    ? property.legalitasTerverifikasi.replace(/^\[CONTOH\]\s*/i, "")
    : "";

  const handleBookmarkClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setPopKey((k) => k + 1);
    onToggleSave?.(property.slug);
  };

  return (
    <article
      className="group flex flex-col rounded-[22px] border border-[#EAE2DE] bg-surface p-2.5 ask-card-enter transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06]"
      style={{ animationDelay: `${Math.min(staggerIndex, 8) * 45}ms` }}
    >
      {/* Rounded photo frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-seafoam-soft">
        <Link
          to={`/properti/${property.slug}`}
          className="block h-full w-full text-left transition-transform duration-150 active:scale-[0.99]"
          aria-label={`Lihat detail ${property.title}`}
        >
          {cover ? (
            <img
              src={cover.url}
              alt={cover.alt || property.title}
              width={cover.width || 800}
              height={cover.height || 600}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ask-muted">
              <Building2 aria-hidden="true" className="h-8 w-8" />
              <span className="text-xs font-medium">Foto belum tersedia</span>
            </div>
          )}
        </Link>

        {/* Top-left status & legalitas badge */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ask-ink/70 px-2.5 py-1 text-[11px] font-semibold text-white">
          {statusText}
          {legalLabel ? ` · ${legalLabel}` : ""}
        </span>

        {/* Top-right bookmark button */}
        {onToggleSave ? (
          <button
            type="button"
            onClick={handleBookmarkClick}
            className={`absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full shadow-xs ask-press ${
              saved
                ? "bg-crimson text-white"
                : "bg-surface/90 text-ask-ink hover:bg-surface"
            }`}
            aria-label={saved ? "Hapus dari tersimpan" : "Simpan properti"}
            aria-pressed={saved}
          >
            <span
              key={popKey}
              className={popKey > 0 ? "ask-pop inline-flex" : "inline-flex"}
            >
              <Bookmark
                aria-hidden="true"
                className="h-4 w-4"
                fill={saved ? "currentColor" : "none"}
              />
            </span>
          </button>
        ) : null}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-0.5 truncate text-[11px] font-medium text-ask-muted">
              {property.lokasi || "Lokasi terverifikasi"}
              {property.tipe ? ` · ${propertyTypeLabel(property.tipe)}` : ""}
            </p>
            <h3 className="font-display text-[17px] font-semibold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
              <Link
                to={`/properti/${property.slug}`}
                className="hover:underline focus-visible:underline"
              >
                {property.title}
              </Link>
            </h3>
          </div>

          <Link
            to={`/properti/${property.slug}`}
            aria-label={`Buka detail ${property.title}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ask-border text-ask-ink group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn"
          >
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-[#F0EAE7] pt-3.5">
          <p className="truncate text-[11px] tabular-nums text-ask-muted">
            {specs.length > 0 ? specs.join(" · ") : property.kondisi || "Siap survei"}
          </p>
          <p className="shrink-0 font-display text-base font-bold tabular-nums text-crimson sm:text-[17px]">
            {formatRupiah(property.harga)}
            {property.tujuan === "sewa" && property.harga ? (
              <span className="ml-0.5 font-sans text-[10px] font-medium text-ask-muted">
                /thn
              </span>
            ) : null}
          </p>
        </div>
      </div>
    </article>
  );
}
