import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  BookOpen,
  HelpCircle,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import type { BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import { BrandLogoImg } from "~/components/brand-logo-img";

const DESKTOP_NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/katalog", label: "Katalog" },
  { to: "/titip-jual", label: "Titip Jual" },
  { to: "/tentang-kami", label: "Tentang" },
  { to: "/artikel", label: "Artikel" },
  { to: "/kontak", label: "FAQ & Kontak" },
];

const MOBILE_NAV_ITEMS = [
  {
    number: "01",
    to: "/",
    label: "Beranda",
    subtitle: "Ringkasan & pilihan utama",
    end: true,
  },
  {
    number: "02",
    to: "/katalog",
    label: "Katalog",
    subtitle: "Cari hunian, ruko & kavling",
  },
  {
    number: "03",
    to: "/titip-jual",
    label: "Titip Jual",
    subtitle: "Pasarkan aset Anda",
  },
  {
    number: "04",
    to: "/tentang-kami",
    label: "Tentang",
    subtitle: "Profil & standar legalitas",
  },
  {
    number: "05",
    to: "/kontak",
    label: "FAQ & Kontak",
    subtitle: "Pertanyaan umum, kantor & survei",
  },
];

export function SiteHeader({
  logoUrl,
  settings,
}: {
  logoUrl?: string;
  settings?: BusinessSettings;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [underline, setUnderline] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  const resolvedLogo =
    logoUrl?.trim() || settings?.logoUrl?.trim() || "/images/logo-ask.png";

  const isNavActive = useCallback(
    (to: string, end?: boolean) => {
      if (end) return pathname === to;
      if (to === "/katalog" && pathname.startsWith("/properti/")) return true;
      return pathname === to || pathname.startsWith(`${to}/`);
    },
    [pathname]
  );

  const measureUnderline = useCallback(() => {
    const activeItem = DESKTOP_NAV_ITEMS.find((item) =>
      isNavActive(item.to, item.end)
    );
    const navEl = navRef.current;
    if (!activeItem || !navEl) {
      setUnderline((prev) => ({ ...prev, visible: false }));
      return;
    }
    const linkEl = itemRefs.current[activeItem.to];
    if (!linkEl) return;

    setUnderline({
      left: linkEl.offsetLeft,
      width: linkEl.offsetWidth,
      visible: linkEl.offsetWidth > 0,
    });
  }, [isNavActive]);

  useLayoutEffect(() => {
    measureUnderline();
  }, [measureUnderline]);

  useEffect(() => {
    window.addEventListener("resize", measureUnderline);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(measureUnderline);
    }
    return () => window.removeEventListener("resize", measureUnderline);
  }, [measureUnderline]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waHref = settings?.whatsappNumber
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        settings.whatsappDefaultMessage ||
          "Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai kebutuhan properti dan jadwal survei lokasi."
      )
    : null;

  const isArtikelActive =
    pathname === "/artikel" || pathname.startsWith("/artikel/");
  const isFaqActive = pathname === "/kontak" && hash === "#faq";

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        scrolled
          ? "border-b border-[#E5DDD9] bg-[#FFF7F5]/92 backdrop-blur-xl shadow-[0_8px_30px_-20px_rgba(24,41,47,0.35)]"
          : "border-b border-[#ECE3DF]/80 bg-[#FFF7F5]/82 backdrop-blur-lg"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:gap-8 lg:px-8">
        {/* Zone 1: Brand mark */}
        <Link
          to="/"
          className="flex shrink-0 items-center whitespace-nowrap rounded-full ask-press"
          aria-label="Ke beranda Amanah Selaras Karya"
        >
          <BrandLogoImg
            src={resolvedLogo}
            alt="Logo PT Amanah Selaras Karya"
            width={150}
            height={44}
            className="h-9 w-auto max-w-[190px] select-none object-contain mix-blend-multiply sm:h-10 sm:max-w-[210px]"
          />
        </Link>

        {/* Zone 2: Desktop nav links with gliding active underline */}
        <nav
          ref={navRef}
          aria-label="Navigasi utama"
          className="relative hidden items-center gap-5 md:flex lg:gap-7"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active = isNavActive(item.to, item.end);
            return (
              <Link
                key={item.to}
                ref={(el) => {
                  itemRefs.current[item.to] = el;
                }}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1.5 font-display text-sm font-medium transition-colors ask-press ${
                  active
                    ? "text-[#18292F]"
                    : "text-[#526770] hover:text-[#18292F]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[#DB1B1A] transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: `${underline.width}px`,
              transform: `translate3d(${underline.left}px, 0, 0)`,
              opacity: underline.visible ? 1 : 0,
            }}
          />
        </nav>

        {/* Zone 3: Modern Mobile Pill Trigger + Full-Screen Editorial Overlay */}
        <div className="flex shrink-0 items-center gap-2.5 md:hidden">
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label={
                  mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
                }
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-sheet"
                className={`inline-flex h-11 items-center gap-2.5 rounded-full border pl-4 pr-3.5 font-display text-xs font-semibold tracking-wide transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ask-press ${
                  mobileOpen
                    ? "border-[#18292F] bg-[#18292F] text-white"
                    : "border-[#E3DAD6] bg-white/90 text-[#18292F] shadow-xs hover:border-[#2B687B]"
                }`}
              >
                <span>{mobileOpen ? "Tutup" : "Menu"}</span>
                <span className="relative block h-3 w-4" aria-hidden="true">
                  <span
                    className={`absolute left-0 top-1/2 -mt-[0.875px] block h-[1.75px] w-4 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      mobileOpen
                        ? "translate-y-0 rotate-45 bg-white"
                        : "-translate-y-[3.25px] bg-[#18292F]"
                    }`}
                  />
                  <span
                    className={`absolute right-0 top-1/2 -mt-[0.875px] block h-[1.75px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      mobileOpen
                        ? "w-4 translate-y-0 -rotate-45 bg-white"
                        : "w-2.5 translate-y-[3.25px] bg-[#DB1B1A]"
                    }`}
                  />
                </span>
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#18292F]/45 backdrop-blur-sm ask-sheet-backdrop md:hidden" />
              <Dialog.Content
                id="mobile-nav-sheet"
                className="fixed inset-0 z-50 flex flex-col overflow-x-hidden overflow-y-auto bg-[#FFF7F5] focus:outline-none ask-sheet-panel md:hidden"
              >
                <Dialog.Title className="sr-only">
                  Menu navigasi Amanah Selaras Karya
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Navigasi halaman utama website PT Amanah Selaras Karya
                </Dialog.Description>

                {/* Soft ambient radial accents matching zip design */}
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#8CC7C3]/25 blur-3xl"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -left-16 bottom-24 h-56 w-56 rounded-full bg-[#DB1B1A]/6 blur-3xl"
                  aria-hidden="true"
                />

                {/* Sheet Header */}
                <div className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-[#ECE3DF] px-5">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex shrink-0 items-center ask-press"
                    aria-label="Ke beranda Amanah Selaras Karya"
                  >
                    <BrandLogoImg
                      src={resolvedLogo}
                      alt="Logo PT Amanah Selaras Karya"
                      width={140}
                      height={40}
                      className="h-9 w-auto select-none object-contain mix-blend-multiply"
                    />
                  </Link>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Tutup menu"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[#18292F] text-white shadow-sm hover:bg-[#DB1B1A] ask-arrow-btn"
                    >
                      <X
                        aria-hidden="true"
                        className="h-4 w-4"
                        strokeWidth={2.2}
                      />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Main Content */}
                <div className="relative z-10 flex flex-1 flex-col justify-between gap-6 px-5 pb-7 pt-6">
                  <div>
                    <p className="mb-2 font-editorial text-2xl text-[#2B687B]">
                      Navigasi Utama
                    </p>

                    <nav
                      className="divide-y divide-[#EAE2DE] border-y border-[#EAE2DE]"
                      aria-label="Navigasi seluler"
                    >
                      {MOBILE_NAV_ITEMS.map((item, idx) => {
                        const active = isNavActive(item.to, item.end);
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setMobileOpen(false)}
                            style={{ animationDelay: `${60 + idx * 45}ms` }}
                            className="group flex w-full items-center justify-between gap-4 py-3.5 text-left ask-menu-item-in ask-press"
                          >
                            <div className="flex min-w-0 items-baseline gap-3.5">
                              <span
                                className={`text-[11px] font-bold tabular-nums tracking-wider ${
                                  active ? "text-[#DB1B1A]" : "text-[#526770]"
                                }`}
                              >
                                {item.number}
                              </span>
                              <div className="min-w-0">
                                <span
                                  className={`block font-display text-[22px] font-semibold leading-tight tracking-tight transition-colors ${
                                    active
                                      ? "text-[#DB1B1A]"
                                      : "text-[#18292F] group-hover:text-[#2B687B]"
                                  }`}
                                >
                                  {item.label}
                                </span>
                                <span className="mt-0.5 block truncate text-[11px] text-[#526770]">
                                  {item.subtitle}
                                </span>
                              </div>
                            </div>

                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                active
                                  ? "bg-[#DB1B1A] text-white"
                                  : "border border-[#E3DAD6] bg-white text-[#18292F] group-hover:bg-[#18292F] group-hover:text-white"
                              }`}
                            >
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              />
                            </span>
                          </Link>
                        );
                      })}
                    </nav>

                    {/* Quick Resource Cards */}
                    <div
                      className="mt-5 grid grid-cols-2 gap-3 ask-menu-item-in"
                      style={{ animationDelay: "300ms" }}
                    >
                      <Link
                        to="/artikel"
                        onClick={() => setMobileOpen(false)}
                        className={`rounded-2xl border p-3.5 text-left transition-all ask-press ${
                          isArtikelActive
                            ? "border-[#8CC7C3] bg-[#E8F4F3] text-[#1C4856]"
                            : "border-[#EAE2DE] bg-white text-[#18292F] hover:border-[#8CC7C3]"
                        }`}
                      >
                        <BookOpen
                          aria-hidden="true"
                          className="mb-2 h-4 w-4 text-[#2B687B]"
                          strokeWidth={1.9}
                        />
                        <p className="text-xs font-bold leading-snug">
                          Artikel & Tips
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#526770]">
                          Edukasi KPR & legal
                        </p>
                      </Link>

                      <Link
                        to="/kontak#faq"
                        onClick={() => setMobileOpen(false)}
                        className={`rounded-2xl border p-3.5 text-left transition-all ask-press ${
                          isFaqActive
                            ? "border-[#8CC7C3] bg-[#E8F4F3] text-[#1C4856]"
                            : "border-[#EAE2DE] bg-white text-[#18292F] hover:border-[#8CC7C3]"
                        }`}
                      >
                        <HelpCircle
                          aria-hidden="true"
                          className="mb-2 h-4 w-4 text-[#DB1B1A]"
                          strokeWidth={1.9}
                        />
                        <p className="text-xs font-bold leading-snug">FAQ</p>
                        <p className="mt-0.5 text-[11px] text-[#526770]">
                          Pertanyaan umum
                        </p>
                      </Link>
                    </div>
                  </div>

                  {/* Bottom Editorial Deep-Teal CTA Card */}
                  <div
                    className="space-y-4 rounded-[24px] bg-[#1C4856] p-5 text-white shadow-xl shadow-[#18292F]/18 ask-menu-item-in"
                    style={{ animationDelay: "340ms" }}
                  >
                    <div>
                      <p className="font-editorial text-xl leading-none text-[#8CC7C3]">
                        Siap Survei Lokasi?
                      </p>
                      <p className="mt-1.5 text-xs text-white/80">
                        {settings?.officeHours ||
                          "Jadwalkan survei lokasi & konsultasi properti bersama tim kami."}
                      </p>
                    </div>

                    {waHref ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#DB1B1A] text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#B51413] ask-press"
                      >
                        <MessageCircle aria-hidden="true" className="h-4 w-4" />
                        <span>Konsultasi via WhatsApp</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <Link
                        to="/kontak"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#DB1B1A] text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#B51413] ask-press"
                      >
                        <MessageCircle aria-hidden="true" className="h-4 w-4" />
                        <span>Hubungi Tim Kami</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    {settings?.whatsappNumber || settings?.address ? (
                      <div className="flex items-center justify-between gap-3 border-t border-white/15 pt-2 text-[11px] text-white/85">
                        {settings?.whatsappNumber ? (
                          <a
                            href={`tel:+${settings.whatsappNumber.replace(/[^0-9]/g, "")}`}
                            className="inline-flex items-center gap-1.5 tabular-nums hover:text-white"
                          >
                            <Phone
                              aria-hidden="true"
                              className="h-3.5 w-3.5 text-[#8CC7C3]"
                            />
                            <span>+{settings.whatsappNumber}</span>
                          </a>
                        ) : null}
                        {settings?.address ? (
                          <span className="truncate text-white/70">
                            {settings.address}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
