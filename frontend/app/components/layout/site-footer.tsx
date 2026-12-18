import { Link } from "react-router";
import type { BusinessSettings } from "~/lib/wp-api";

export function SiteFooter({ settings }: { settings: BusinessSettings }) {
  return (
    <footer className="border-t border-seafoam/30 bg-petrol-dark text-canvas">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-16 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm space-y-2">
            <p className="font-serif text-lg font-semibold text-canvas">
              Amanah Selaras Karya
            </p>
            <p className="text-xs leading-relaxed text-seafoam-light">
              {settings.siteContent?.footerDescription?.trim() ||
                "Jasa jual, beli, sewa, dan perantara properti dengan informasi transparan serta pendampingan transaksi dan legalitas."}
            </p>
            {settings.address ? (
              <p className="text-xs text-seafoam-light">{settings.address}</p>
            ) : null}
          </div>

          <nav
            aria-label="Navigasi Footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-seafoam-light"
          >
            <Link to="/katalog" className="min-h-11 inline-flex items-center hover:text-white">
              Katalog Properti
            </Link>
            <Link to="/titip-jual" className="min-h-11 inline-flex items-center hover:text-white">
              Titip Jual / Sewa
            </Link>
            <Link to="/tentang-kami" className="min-h-11 inline-flex items-center hover:text-white">
              Tentang Kami
            </Link>
            <Link to="/artikel" className="min-h-11 inline-flex items-center hover:text-white">
              Artikel
            </Link>
            <Link to="/kontak" className="min-h-11 inline-flex items-center hover:text-white">
              FAQ & Kontak
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-seafoam/20 pt-6 text-xs text-seafoam-light">
          © {new Date().getFullYear()}{" "}
          {settings.siteContent?.copyrightText?.trim() ||
            "Amanah Selaras Karya. Hak Cipta Dilindungi."}
        </div>
      </div>
    </footer>
  );
}
