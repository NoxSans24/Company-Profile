import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useOutletContext } from "react-router";
import type { BusinessSettings } from "~/lib/wp-api";
import {
  BookOpen,
  Building2,
  ExternalLink,
  FileEdit,
  HelpCircle,
  Inbox,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import {
  adminLogout,
  getAdminToken,
  getAdminUser,
  isPreviewSession,
  type AdminUser,
} from "~/lib/admin-api";
import { cn } from "~/lib/utils";

const ADMIN_NAV = [
  { to: "/admin", label: "Daftar Properti", icon: Building2, end: true },
  { to: "/admin/permintaan", label: "Survei & Titip Jual", icon: Inbox },
  { to: "/admin/konten", label: "Editor Konten Web", icon: FileEdit },
  { to: "/admin/artikel", label: "Kelola Artikel", icon: BookOpen },
  { to: "/admin/faq", label: "Kelola FAQ", icon: HelpCircle },
  { to: "/admin/pengaturan", label: "Pengaturan Kontak", icon: Settings },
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
  const outletCtx = useOutletContext<{ settings?: BusinessSettings } | null>();
  const resolvedLogo =
    outletCtx?.settings?.logoUrl?.trim() || "/images/logo-ask.png";
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }
    setUser(getAdminUser());
    setReady(true);
  }, [navigate]);

  const handleLogout = async () => {
    await adminLogout();
    navigate("/admin/login", { replace: true });
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-petrol-muted">
        Memeriksa sesi admin...
      </div>
    );
  }

  const preview = isPreviewSession();

  const SidebarContent = (
    <div className="flex h-full flex-col bg-petrol text-canvas">
      <div className="flex items-center gap-3 border-b border-seafoam/30 px-5 py-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-canvas p-1">
          <img
            src={resolvedLogo}
            alt="Logo ASK"
            width={28}
            height={28}
            referrerPolicy="no-referrer"
            className="h-7 w-7 object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold tracking-wider text-white">
            ASK PROPERTIES
          </p>
          <p className="text-[11px] text-seafoam-light">ADMIN WORKSPACE</p>
        </div>
      </div>

      <nav aria-label="Menu Admin" className="flex-1 space-y-1 p-3">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex min-h-11 items-center gap-3 rounded-md px-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-crimson text-white"
                    : "text-seafoam-light hover:bg-petrol-dark hover:text-white"
                )
              }
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <Link
          to="/"
          className="mt-4 flex min-h-11 items-center gap-3 rounded-md border-t border-seafoam/20 px-3.5 pt-3 text-sm font-medium text-seafoam-light hover:text-white"
        >
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>Lihat Website Publik</span>
        </Link>
      </nav>

      <div className="space-y-3 border-t border-seafoam/30 p-4">
        <div className="rounded-md border border-seafoam/30 bg-petrol-dark p-3 text-xs">
          <p className="font-semibold text-white">
            {preview ? "MODE PRATINJAU UI" : "SINKRONISASI PUBLIK"}
          </p>
          <p className="mt-1 text-[11px] text-seafoam-light">
            {preview
              ? "Perubahan tidak disimpan ke database WordPress."
              : "Tersinkron langsung ke WordPress CMS."}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {user?.name || "Admin"}
            </p>
            <p className="truncate text-[11px] text-seafoam-light">
              {user?.email || "Administrator"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar dari dashboard"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-seafoam-light hover:bg-petrol-dark hover:text-white"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shadow-xl">{SidebarContent}</div>
          <button
            type="button"
            aria-label="Tutup menu admin"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-petrol-dark/40"
          />
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-seafoam/50 bg-surface px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu admin"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-seafoam/60 text-petrol lg:hidden"
            >
              {mobileOpen ? (
                <X aria-hidden="true" className="h-5 w-5" />
              ) : (
                <Menu aria-hidden="true" className="h-5 w-5" />
              )}
            </button>
            <div>
              {eyebrow ? (
                <p className="text-[11px] font-semibold uppercase tracking-widest text-crimson">
                  {eyebrow}
                </p>
              ) : null}
              <h1 className="font-serif text-xl font-medium text-petrol sm:text-2xl">
                {title}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-seafoam/60 bg-seafoam-soft px-3 py-1.5 text-xs font-semibold text-petrol sm:inline-flex">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-600"
              />
              {preview ? "Mode Pratinjau" : "Publik Aktif"}
            </span>
            {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
