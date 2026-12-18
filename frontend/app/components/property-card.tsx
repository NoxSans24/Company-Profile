import { Link } from "react-router";
import { Building2, MapPin } from "lucide-react";
import type { PropertyItem } from "~/lib/wp-api";
import { formatRupiah, propertyTypeLabel } from "~/lib/utils";
import { Button } from "~/components/ui/button";

export function PropertyCard({ property }: { property: PropertyItem }) {
  const cover = property.gallery[0];
  const specs: string[] = [];
  if (property.kamarTidur) specs.push(`${property.kamarTidur} KT`);
  if (property.luasTanah) specs.push(`LT ${property.luasTanah} m²`);
  if (property.luasBangunan) specs.push(`LB ${property.luasBangunan} m²`);
  if (property.legalitasTerverifikasi) {
    specs.push(property.legalitasTerverifikasi);
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-seafoam/50 bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/properti/${property.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-seafoam-soft"
      >
        {cover ? (
          <img
            src={cover.url}
            alt={cover.alt}
            width={cover.width || 800}
            height={cover.height || 500}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-petrol-muted">
            <Building2 aria-hidden="true" className="h-8 w-8" />
            <span className="text-xs font-medium">Foto belum tersedia</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded bg-surface/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-petrol">
            {property.tujuan === "sewa" ? "Disewa" : "Dijual"}
          </span>
          {property.tipe ? (
            <span className="rounded bg-petrol px-2.5 py-1 text-[11px] font-semibold text-white">
              {propertyTypeLabel(property.tipe)}
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        {property.lokasi ? (
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-petrol-muted">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-crimson" />
            <span>{property.lokasi}</span>
          </p>
        ) : null}

        <h3 className="font-serif text-lg font-medium leading-snug text-petrol">
          <Link
            to={`/properti/${property.slug}`}
            className="hover:underline focus-visible:underline"
          >
            {property.title}
          </Link>
        </h3>

        {specs.length > 0 ? (
          <p className="text-xs text-petrol-muted">{specs.join(" • ")}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="font-serif text-lg font-semibold text-crimson">
            {formatRupiah(property.harga)}
          </p>
          <Button asChild variant="secondary" size="sm">
            <Link to={`/properti/${property.slug}`}>Lihat Detail</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
