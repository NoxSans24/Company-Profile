import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
} from "lucide-react";
import type { PropertyItem } from "~/lib/wp-api";
import {
  buildPropertyInquiryUrl,
  formatPropertyDate,
  formatRentalPeriod,
  formatRupiah,
  propertyTypeLabel,
  resolvePropertyWhatsAppNumber,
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
  const [activeImage, setActiveImage] = useState(0);
  const images = property.gallery;
  const imageCount = images.length;
  const activeIndex = imageCount > 0 ? Math.min(activeImage, imageCount - 1) : 0;

  const specs: string[] = [];
  if (property.luasTanah) specs.push(`LT ${property.luasTanah} m²`);
  if (property.luasBangunan) specs.push(`LB ${property.luasBangunan} m²`);
  if (property.kamarTidur) specs.push(`${property.kamarTidur} KT`);
  if (property.kamarMandi) specs.push(`${property.kamarMandi} KM`);

  const statusText = property.tujuan === "sewa" ? "Disewa" : "Dijual";
  const typeLabel = property.tipe ? propertyTypeLabel(property.tipe) : "";
  const dateLabel = formatPropertyDate(property.updatedAt);
  const waUrl = buildPropertyInquiryUrl(
    resolvePropertyWhatsAppNumber(property.whatsappNumber, whatsappNumber),
    property.slug,
    property.title
  );

  const handleBookmarkClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setPopKey((k) => k + 1);
    onToggleSave?.(property.slug);
  };

  const showImage = (e: React.MouseEvent<HTMLButtonElement>, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (imageCount > 0) setActiveImage((index + imageCount) % imageCount);
  };

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-[18px] border border-[#EAE2DE] bg-surface ask-card-enter transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-seafoam hover:shadow-xl hover:shadow-ask-ink/[0.06]"
      style={{ animationDelay: `${Math.min(staggerIndex, 8) * 45}ms` }}
    >
      {/* Photo frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-seafoam-soft">
        {imageCount > 0 ? (
          <div
            className="flex h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {images.map((image, idx) => (
              <Link
                key={`${image.url}-${idx}`}
                to={`/properti/${property.slug}`}
                className="block h-full w-full shrink-0 text-left transition-transform duration-150 active:scale-[0.99]"
                aria-label={`Lihat detail ${property.title}`}
                aria-hidden={idx !== activeIndex}
                tabIndex={idx === activeIndex ? 0 : -1}
              >
                <img
                  src={image.url}
                  alt={image.alt || property.title}
                  width={image.width || 800}
                  height={image.height || 600}
                  loading={idx === 0 ? "eager" : "lazy"}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ask-muted">
            <Building2 aria-hidden="true" className="h-8 w-8" />
            <span className="text-xs font-medium">Foto belum tersedia</span>
          </div>
        )}

        {imageCount > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => showImage(e, activeIndex - 1)}
              aria-label={`Gambar sebelumnya untuk ${property.title}`}
              className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ask-ink shadow-md hover:bg-white ask-press"
            >
              <ChevronLeft
                aria-hidden="true"
                className="h-5 w-5"
                strokeWidth={2.5}
              />
            </button>
            <button
              type="button"
              onClick={(e) => showImage(e, activeIndex + 1)}
              aria-label={`Gambar berikutnya untuk ${property.title}`}
              className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ask-ink shadow-md hover:bg-white ask-press"
            >
              <ChevronRight
                aria-hidden="true"
                className="h-5 w-5"
                strokeWidth={2.5}
              />
            </button>
            <div className="absolute inset-x-0 bottom-1 z-10 flex items-center justify-center gap-0.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => showImage(e, idx)}
                  aria-label={`Tampilkan gambar ${idx + 1} dari ${imageCount}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  className="flex h-11 w-6 items-center justify-center ask-press"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      idx === activeIndex ? "w-4 bg-white" : "w-1.5 bg-white/60"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        ) : null}

        <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center rounded-md bg-crimson px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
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
              <span className="ml-1 whitespace-nowrap font-sans text-xs font-semibold text-ask-muted">
                {formatRentalPeriod(property.periodeSewa, "slash")}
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

        <div className="mt-auto flex items-center justify-end border-t border-[#F0EAE7] pt-3">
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
