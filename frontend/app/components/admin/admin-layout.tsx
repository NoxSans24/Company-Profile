import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router";
import * as Dialog from "@radix-ui/react-dialog";
import type { BusinessSettings } from "~/lib/wp-api";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  FileEdit,
  HelpCircle,
  History,
  Inbox,
  LogOut,
  Settings,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  adminLogout,
  adminVerifySession,
  getAdminToken,
  getAdminUser,
  isPreviewSession,
  type AdminUser,
} from "~/lib/admin-api";
import { cn } from "~/lib/utils";
import { BrandLogoImg } from "~/components/brand-logo-img";

const ADMIN_NAV: {
  to: string;
  label: string;
  icon: typeof Building2;
  end?: boolean;
  adminOnly?: boolean;
}[] = [
  { to: "/admin", label: "Daftar Properti", icon: Building2, end: true },
  {
    to: "/admin/permintaan",
    label: "Survei & Titip Jual",
    icon: Inbox,
    adminOnly: true,
  },
  {
    to: "/admin/konten",
    label: "Editor Konten Web",
    icon: FileEdit,
    adminOnly: true,
  },
  { to: "/admin/artikel", label: "Kelola Artikel", icon: BookOpen },
  { to: "/admin/faq", label: "Kelola FAQ", icon: HelpCircle },
  {
    to: "/admin/sampah",
    label: "Tempat Sampah",
    icon: Trash2,
    adminOnly: true,
  },
  {
    to: "/admin/aktivitas",
    label: "Log Aktivitas",
    icon: History,
    adminOnly: true,
  },
  {
    to: "/admin/pengguna",
    label: "Kelola Pengguna",
    icon: Users,
    adminOnly: true,
  },
  {
    to: "/admin/pengaturan",
    label: "Pengaturan Kontak",
    icon: Settings,
    adminOnly: true,
  },
];

export function AdminLayout({
  title,
  eyebrow,
  actions,
  children,
}: {
  title: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const outletCtx = useOutletContext<{ settings?: BusinessSettings } | null>();
  const resolvedLogo =
    outletCtx?.settings?.logoUrl?.trim() || "/images/logo-ask.png";
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const token = getAdminToken();
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }
    void (async () => {
      const valid = await adminVerifySession();
      if (!active) return;
      if (!valid) {
        navigate("/admin/login", { replace: true });
        return;
      }
      setUser(getAdminUser());
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await adminLogout();
    navigate("/admin/login", { replace: true });
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ask-muted">
        Memeriksa sesi admin...
      </div>
    );
  }

  const preview = isPreviewSession();
  const restricted =
    !preview &&
    !user?.canManage &&
    ADMIN_NAV.some(
      (item) =>
        item.adminOnly &&
        (item.end
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to))
    );
  const initials = (user?.name || "AD")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const renderSidebar = (isMobile = false) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#18292F] text-white">
      {/* Subtle seafoam ambient glow matching public footer */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#8CC7C3]/14 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand Pill */}
      <div
        className={`relative z-10 border-b border-white/10 ${
          isMobile ? "space-y-1 px-3 py-2.5" : "space-y-2.5 px-5 py-5"
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={`flex flex-1 items-center justify-center rounded-full bg-white shadow-xs ask-press ${
              isMobile ? "px-3 py-1.5" : "px-4 py-2"
            }`}
            aria-label="Dashboard Admin PT Amanah Selaras Karya"
          >
            <BrandLogoImg
              src={resolvedLogo}
              alt="Logo PT Amanah Selaras Karya"
              width={140}
              height={36}
              className={`w-auto max-w-full select-none object-contain ${
                isMobile ? "h-6" : "h-7"
              }`}
            />
          </Link>
          {isMobile ? (
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup menu admin"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#DB1B1A] ask-press"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </Dialog.Close>
          ) : null}
        </div>
        <p
          className={`text-center font-editorial text-[#8CC7C3] ${
            isMobile ? "text-xs" : "text-sm"
          }`}
        >
          Ruang Kerja Admin
        </p>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Menu Admin"
        className={`no-scrollbar relative z-10 min-h-0 flex-1 overflow-y-auto ${
          isMobile ? "space-y-0.5 p-2.5" : "space-y-1 p-4"
        }`}
      >
        {ADMIN_NAV.filter(
          (item) => !item.adminOnly || preview || user?.canManage
        ).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-full font-semibold tracking-wide transition-all duration-200 ask-press",
                  isMobile
                    ? "min-h-9 px-3.5 text-[11px]"
                    : "min-h-11 px-4 text-xs",
                  isActive
                    ? "bg-[#DB1B1A] text-white shadow-md shadow-black/20"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                )
              }
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className={isMobile ? "pt-1.5" : "pt-4"}>
          <Link
            to="/"
            className={`flex items-center justify-between gap-2 rounded-full border border-white/15 bg-white/6 px-4 font-semibold text-white/85 transition-colors hover:bg-white/14 hover:text-white ask-press ${
              isMobile ? "min-h-9 text-[11px]" : "min-h-11 text-xs"
            }`}
          >
            <span>Lihat Website Publik</span>
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-[#8CC7C3]" />
          </Link>
        </div>
      </nav>

      {/* Sync Status & Profile Footer */}
      <div
        className={`relative z-10 border-t border-white/10 ${
          isMobile ? "space-y-2 p-2.5" : "space-y-3 p-4"
        }`}
      >
        <div
          className={`rounded-2xl border border-white/12 bg-[#1C4856]/75 ${
            isMobile ? "px-3 py-2 text-[11px]" : "p-3.5 text-xs"
          }`}
        >
          <p className="flex items-center gap-2 font-semibold text-white">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                preview ? "bg-amber-400" : "bg-[#8CC7C3]"
              }`}
            />
            <span>{preview ? "Mode Pratinjau UI" : "Terhubung ke WordPress"}</span>
          </p>
          {!isMobile ? (
            <p className="mt-1 text-[11px] leading-relaxed text-white/70">
              {preview
                ? "Perubahan tidak ditulis ke database WordPress."
                : "Data admin dibaca dan ditulis langsung ke WordPress REST API."}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2.5 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex shrink-0 items-center justify-center rounded-full bg-white/14 font-display font-bold text-white ${
                isMobile ? "h-8 w-8 text-[11px]" : "h-9 w-9 text-xs"
              }`}
            >
              {initials}
            </span>
            <div className="min-w-0">
              <p
                className={`truncate font-semibold text-white ${
                  isMobile ? "text-[11px]" : "text-xs"
                }`}
              >
                {user?.name || "Admin"}
              </p>
              <p
                className={`truncate text-white/65 ${
                  isMobile ? "text-[10px]" : "text-[11px]"
                }`}
              >
                {user?.email || "Administrator"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Keluar dari dashboard"
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-white/8 text-white/80 transition-colors hover:bg-[#DB1B1A] hover:text-white ask-press ${
              isMobile ? "h-9 w-9" : "h-10 w-10"
            }`}
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FFF7F5] text-[#18292F]">
      {/* Desktop Rounded Floating Sidebar */}
      <aside className="hidden w-[280px] shrink-0 p-3 pr-0 lg:block">
        <div className="sticky top-3 h-[calc(100vh-1.5rem)] overflow-hidden rounded-[28px] shadow-xl shadow-[#18292F]/12">
          {renderSidebar(false)}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Editorial Top Header */}
        <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-[#FFF7F5]/90 backdrop-blur-lg">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile Pill Trigger matching public navbar */}
              <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                <Dialog.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Buka menu admin"
                    className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-[#E3DAD6] bg-white pl-3.5 pr-3 text-xs font-semibold text-[#18292F] shadow-xs hover:border-[#2B687B] lg:hidden ask-press"
                  >
                    <span>Menu</span>
                    <span className="relative block h-3 w-4" aria-hidden="true">
                      <span className="absolute left-0 top-1/2 -mt-[0.875px] block h-[1.75px] w-4 -translate-y-[3.25px] rounded-full bg-[#18292F]" />
                      <span className="absolute right-0 top-1/2 -mt-[0.875px] block h-[1.75px] w-2.5 translate-y-[3.25px] rounded-full bg-[#DB1B1A]" />
                    </span>
                  </button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-50 bg-[#18292F]/45 backdrop-blur-xs ask-sheet-backdrop lg:hidden" />
                  <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[290px] max-w-[85vw] shadow-2xl focus:outline-none lg:hidden">
                    <Dialog.Title className="sr-only">
                      Menu Navigasi Admin
                    </Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Daftar menu pengelolaan konten dan properti
                    </Dialog.Description>
                    <div className="h-full">{renderSidebar(true)}</div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>

              <div className="min-w-0">
                {eyebrow ? (
                  <p className="truncate font-editorial text-base leading-none text-[#2B687B] sm:text-lg">
                    {eyebrow}
                  </p>
                ) : null}
                <h1 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#18292F] sm:text-2xl">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-2 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-3.5 py-1.5 text-xs font-semibold text-[#1C4856] sm:inline-flex">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    preview ? "bg-amber-500" : "bg-[#2B687B]"
                  }`}
                />
                {preview ? "Mode Pratinjau" : "Publik Aktif"}
              </span>
              {actions && !restricted ? (
                <div className="flex items-center gap-2">{actions}</div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-8 ask-page-enter">
          {restricted ? (
            <div
              role="alert"
              className="rounded-[24px] border border-[#F3C6C3] bg-[#FFF0EF] p-6 text-sm text-[#B51413]"
            >
              Akses ditolak. Halaman ini hanya untuk Administrator.
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
