import { useState } from "react";
import { Link, NavLink } from "react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/katalog", label: "Katalog" },
  { to: "/titip-jual", label: "Titip Jual / Sewa" },
  { to: "/tentang-kami", label: "Tentang Kami" },
  { to: "/artikel", label: "Artikel" },
  { to: "/kontak", label: "FAQ & Kontak" },
];

export function SiteHeader({ logoUrl }: { logoUrl?: string }) {
  const [open, setOpen] = useState(false);
  const resolvedLogo = logoUrl?.trim() || "/images/logo-ask.png";

  return (
    <header className="sticky top-0 z-40 border-b border-seafoam/40 bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2.5 text-petrol"
        >
          <img
            src={resolvedLogo}
            alt="Logo Amanah Selaras Karya"
            width={34}
            height={34}
            referrerPolicy="no-referrer"
            className="h-8 w-8 shrink-0 object-contain"
          />
          <span className="font-serif text-base font-semibold tracking-wide sm:text-lg">
            AMANAH SELARAS KARYA
          </span>
        </Link>

        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-5 lg:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "min-h-11 inline-flex items-center text-sm font-medium transition-colors",
                  isActive
                    ? "font-semibold text-petrol underline decoration-crimson decoration-2 underline-offset-8"
                    : "text-petrol-muted hover:text-petrol"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button asChild variant="primary" size="sm">
            <Link to="/titip-jual">Titip Jual / Sewa</Link>
          </Button>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button
              type="button"
              aria-label="Buka menu navigasi"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-seafoam/60 bg-surface text-petrol lg:hidden"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-petrol-dark/40" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col bg-canvas p-6 shadow-xl focus:outline-none">
              <div className="flex items-center justify-between border-b border-seafoam/40 pb-4">
                <Dialog.Title className="font-serif text-base font-semibold text-petrol">
                  Menu Navigasi
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Tutup menu navigasi"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-petrol hover:bg-seafoam-soft"
                  >
                    <X aria-hidden="true" className="h-5 w-5" />
                  </button>
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">
                Daftar halaman utama website Amanah Selaras Karya
              </Dialog.Description>
              <nav
                aria-label="Navigasi Mobile"
                className="mt-4 flex flex-col gap-1"
              >
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex min-h-11 items-center rounded px-3 text-sm font-medium",
                        isActive
                          ? "bg-seafoam-soft font-semibold text-petrol"
                          : "text-petrol-muted hover:bg-surface"
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto pt-6">
                <Button asChild variant="primary" className="w-full">
                  <Link to="/titip-jual" onClick={() => setOpen(false)}>
                    Titip Jual / Sewa Properti
                  </Link>
                </Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
