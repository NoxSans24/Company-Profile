import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  MapPin,
  MessageCircle,
} from "lucide-react";
import type { PropertyItem } from "~/lib/wp-api";
import {
  buildPropertyInquiryUrl,
  formatPropertyDate,
  formatRupiah,
  propertyTypeLabel,
} from "~/lib/utils";

interface PropertyCardProps {
  property: PropertyItem;
  saved?: boolean;
  onToggleSave?: (slug: string) => void;
  staggerIndex?: number;
  whatsappNumber?: string;
}

export function PropertyCard({
  property,
  saved = false,
  onToggleSave,
  staggerIndex = 0,
  whatsappNumber = "",
}: PropertyCardProps) {
  const [popKey, setPopKey] = useState(0);
  const cover = property.gallery[0];

  const specs: string[] = [];
  if (property.luasTanah) specs.push(`LT ${property.luasTanah} m²`);
  if (property.luasBangunan) specs.push(`LB ${property.luasBangunan} m²`);
  if (property.kamarTidur) specs.push(`${property.kamarTidur} KT`);
  if (property.kamarMandi) specs.push(`${property.kamarMandi} KM`);

  const statusText = property.tujuan === "sewa" ? "Disewa" : "Dijual";
  const typeLabel = property.tipe ? propertyTypeLabel(property.tipe) : "";
  const dateLabel = formatPropertyDate(property.updatedAt);
  const waUrl = buildPropertyInquiryUrl(
    whatsappNumber,
    property.slug,
    property.title
  );

  const handleBookmarkClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setPopKey((k) => k + 1);
    onToggleSave?.(property.slug);
  };

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-[18px] border border-[#EAE2DE] bg-surface ask-card-enter transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06]"
      style={{ animationDelay: `${Math.min(staggerIndex, 8) * 45}ms` }}
    >
      {/* Photo frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-seafoam-soft">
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

        <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center rounded-md bg-ask-ink/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
          {statusText}
          {typeLabel ? ` · ${typeLabel}` : ""}
        </span>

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
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 font-display text-[17px] font-bold leading-tight tabular-nums text-crimson">
            {formatRupiah(property.harga)}
            {property.tujuan === "sewa" && property.harga ? (
              <span className="ml-0.5 font-sans text-[10px] font-medium text-ask-muted">
                /thn
              </span>
            ) : null}
          </p>
          {dateLabel ? (
            <span className="shrink-0 pt-0.5 text-[10px] tabular-nums text-ask-muted">
              {dateLabel}
            </span>
          ) : null}
        </div>

        <h3 className="mt-1.5 font-display text-sm font-semibold leading-snug text-ask-ink transition-colors group-hover:text-petrol">
          <Link
            to={`/properti/${property.slug}`}
            className="line-clamp-2 hover:underline focus-visible:underline"
          >
            {property.title}
          </Link>
        </h3>

        <p className="mt-1 flex items-center gap-1 text-xs text-ask-muted">
          <MapPin
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-petrol"
          />
          <span className="truncate">
            {property.lokasi || "Lokasi terverifikasi"}
          </span>
        </p>

        <div className="mb-3 mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium tabular-nums text-ask-muted">
          {specs.length > 0 ? (
            specs.map((spec, idx) => (
              <span key={spec} className="inline-flex items-center gap-2">
                {idx > 0 ? (
                  <span aria-hidden="true" className="text-ask-border">
                    ·
                  </span>
                ) : null}
                {spec}
              </span>
            ))
          ) : (
            <span>{property.kondisi || "Siap survei"}</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F0EAE7] pt-3">
          <p className="min-w-0 truncate text-[11px] font-medium text-ask-muted">
            Tim Amanah Selaras Karya
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-petrol px-3.5 text-[11px] font-semibold text-white hover:bg-petrol-dark ask-press"
                aria-label={`Tanya via WhatsApp tentang ${property.title}`}
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            ) : null}
            <Link
              to={`/properti/${property.slug}`}
              aria-label={`Buka detail ${property.title}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ask-border text-ask-ink group-hover:border-petrol-dark group-hover:bg-petrol-dark group-hover:text-white ask-arrow-btn"
            >
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
