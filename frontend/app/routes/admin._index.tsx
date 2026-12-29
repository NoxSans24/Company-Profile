import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  HelpCircle,
  Inbox,
  Plus,
  Search,
  Star,
} from "lucide-react";
import {
  adminDeleteProperty,
  adminGetStats,
  adminListProperties,
  adminSaveProperty,
  getAdminToken,
  type AdminStats,
} from "~/lib/admin-api";
import type { PropertyItem } from "~/lib/wp-api";
import {
  formatRentalPeriod,
  formatRupiah,
  propertyTypeLabel,
} from "~/lib/utils";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Manajemen Properti & Unit | Admin Amanah Selaras Karya" }];
}

export default function AdminPropertiesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<PropertyItem[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [tujuanFilter, setTujuanFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PropertyItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const [propRes, statsRes] = await Promise.all([
      adminListProperties(),
      adminGetStats(),
    ]);
    setItems(propRes.items);
    setStats(statsRes.data);
    setError(propRes.error || statsRes.error);
    setLoading(false);
  };

  useEffect(() => {
    if (!getAdminToken()) return;
    void loadData();
  }, []);

  const locations = Array.from(
    new Set(items.map((p) => p.lokasi).filter(Boolean))
  );

  const filtered = items.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.lokasi.toLowerCase().includes(q) ||
      p.tipe.toLowerCase().includes(q);
    const matchRegion = !regionFilter || p.lokasi === regionFilter;
    const matchTujuan = !tujuanFilter || p.tujuan === tujuanFilter;
    return matchSearch && matchRegion && matchTujuan;
  });

  const totalValue =
    stats?.portfolioValue ?? items.reduce((acc, p) => acc + (p.harga ?? 0), 0);
  const featuredCount =
    stats?.featured ?? items.filter((p) => p.unggulan).length;
  const portfolioCount = stats?.properties ?? items.length;
  const leadCount = stats?.inquiries ?? 0;
  const newLeadCount = stats?.newInquiries ?? 0;
  const articleCount = stats?.articles ?? 0;
  const faqCount = stats?.faqs ?? 0;

  const handleToggleFeatured = async (item: PropertyItem) => {
    const next = !item.unggulan;
    setItems((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, unggulan: next } : p))
    );
    const res = await adminSaveProperty(String(item.id), {
      ...item,
      unggulan: next,
    });
    if (res.error) {
      setItems((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, unggulan: !next } : p))
      );
      toast(res.error, "error");
      return;
    }
    setStats((prev) =>
      prev
        ? { ...prev, featured: Math.max(0, prev.featured + (next ? 1 : -1)) }
        : prev
    );
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await adminDeleteProperty(pendingDelete.id);
    setDeleting(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    const deleted = pendingDelete;
    setItems((prev) => prev.filter((p) => p.id !== deleted.id));
    setStats((prev) =>
      prev
        ? {
            ...prev,
            properties: Math.max(0, prev.properties - 1),
            featured: deleted.unggulan
              ? Math.max(0, prev.featured - 1)
              : prev.featured,
            portfolioValue: Math.max(
              0,
              prev.portfolioValue - (deleted.harga ?? 0)
            ),
          }
        : prev
    );
    toast(`Properti "${deleted.title}" telah dihapus.`, "success");
    setPendingDelete(null);
  };

  return (
    <AdminLayout
      eyebrow="Papan Kendali Portofolio"
      title="Manajemen Properti & Unit"
      actions={
        <Button asChild variant="primary" size="sm">
          <Link to="/admin/properti/baru">
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah Unit
          </Link>
        </Button>
      }
    >
      {/* 4 Editorial KPI Cards with Visual Hierarchy */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-[24px] bg-[#1C4856] p-5 text-white shadow-lg shadow-[#18292F]/10">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-white/80">
              Nilai Portofolio Aktif
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 text-[#8CC7C3]">
              <Building2 aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-white sm:text-3xl">
            {totalValue > 0 ? formatRupiah(totalValue) : "Rp 0"}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#526770]">
              Total Portofolio
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4F3] text-[#2B687B]">
              <Building2 aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#18292F] sm:text-3xl">
            {portfolioCount}{" "}
            <span className="font-sans text-xs font-semibold text-[#526770]">
              Unit
            </span>
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#526770]">
              Survei & Titip Jual
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EF] text-[#DB1B1A]">
              <Inbox aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#18292F] sm:text-3xl">
            {leadCount}{" "}
            <span className="font-sans text-xs font-semibold text-[#526770]">
              Leads
            </span>
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#526770]">
              Sorotan Beranda
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4F3] text-[#2B687B]">
              <Star aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#DB1B1A] sm:text-3xl">
            {featuredCount}{" "}
            <span className="font-sans text-xs font-semibold text-[#526770]">
              Unit
            </span>
          </p>
        </div>
      </div>

      {/* Ringkasan Konten & Antrean */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col justify-between rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#526770]">
              Permintaan Baru
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0EF] text-[#DB1B1A]">
              <Bell aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#18292F] sm:text-3xl">
            {newLeadCount}{" "}
            <span className="font-sans text-xs font-semibold text-[#526770]">
              Menunggu
            </span>
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#526770]">
              Artikel Publik
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4F3] text-[#2B687B]">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#18292F] sm:text-3xl">
            {articleCount}{" "}
            <span className="font-sans text-xs font-semibold text-[#526770]">
              Artikel
            </span>
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#526770]">FAQ Aktif</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4F3] text-[#2B687B]">
              <HelpCircle aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#18292F] sm:text-3xl">
            {faqCount}{" "}
            <span className="font-sans text-xs font-semibold text-[#526770]">
              Pertanyaan
            </span>
          </p>
        </div>
      </div>

      {/* Rounded Search & Filter Dock */}
      <div className="mt-6 flex flex-col gap-3 rounded-[22px] border border-[#EAE2DE] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:flex-1 lg:items-center">
          <div className="relative sm:col-span-3 lg:w-full lg:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B687B]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama properti, lokasi, atau tipe..."
              aria-label="Cari properti"
              className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] pl-10 pr-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]"
            />
          </div>

          <select
            aria-label="Filter lokasi"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-xs font-medium text-[#18292F] lg:w-auto"
          >
            <option value="">Semua Wilayah</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter tujuan transaksi"
            value={tujuanFilter}
            onChange={(e) => setTujuanFilter(e.target.value)}
            className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-xs font-medium text-[#18292F] lg:w-auto"
          >
            <option value="">Dijual & Disewa</option>
            <option value="jual">Dijual</option>
            <option value="sewa">Disewa</option>
          </select>
        </div>

        <p className="px-1 text-xs font-medium tabular-nums text-[#526770]">
          Menampilkan <strong className="text-[#18292F]">{filtered.length}</strong>{" "}
          dari {items.length} unit
        </p>
      </div>

      {/* Property List: Mobile Cards (< md) + Desktop Table (>= md) */}
      <div className="mt-5">
        {loading ? (
          <div className="rounded-[24px] border border-[#EAE2DE] bg-white p-8 text-sm text-[#526770]">
            Memuat properti...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="space-y-2 rounded-[24px] border border-[#F5C5C4] bg-white p-6 text-sm text-[#DB1B1A]"
          >
            <p>{error}</p>
            <Link
              to="/admin/login"
              className="inline-block text-xs font-semibold text-[#2B687B] underline"
            >
              Sesi kedaluwarsa? Klik di sini untuk login ulang
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[24px] border border-[#EAE2DE] bg-white p-8 text-center text-sm text-[#526770]">
            Belum ada properti yang cocok dengan pencarian Anda.
          </div>
        ) : (
          <>
            {/* Mobile Responsive Cards */}
            <div className="space-y-3 md:hidden">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[22px] border border-[#EAE2DE] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    {item.gallery[0] ? (
                      <img
                        src={item.gallery[0].url}
                        alt={item.title}
                        width={64}
                        height={48}
                        referrerPolicy="no-referrer"
                        className="h-14 w-16 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="h-14 w-16 shrink-0 rounded-xl bg-[#E8F4F3]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-[#18292F]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#526770]">
                        {item.lokasi || "Lokasi belum diisi"}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#E8F4F3] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#1C4856]">
                          {(item.status || "tersedia").replace(/_/g, " ")}
                        </span>
                        <span className="text-[11px] text-[#526770]">
                          {propertyTypeLabel(item.tipe)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EAE7] pt-3">
                    <div className="flex items-center gap-2">
                      <p className="font-display text-sm font-bold tabular-nums text-[#DB1B1A]">
                        {formatRupiah(item.harga)}
                        {item.tujuan === "sewa" && item.harga ? (
                          <span className="ml-1 whitespace-nowrap font-sans text-[11px] font-medium text-[#526770]">
                            {formatRentalPeriod(item.periodeSewa, "slash")}
                          </span>
                        ) : null}
                      </p>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.unggulan}
                        aria-label={`Sorotan utama ${item.title}`}
                        onClick={() => void handleToggleFeatured(item)}
                        className={`inline-flex min-h-9 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                          item.unggulan
                            ? "bg-[#1C4856] text-white"
                            : "bg-[#F4EFEC] text-[#526770]"
                        }`}
                      >
                        <Star
                          aria-hidden="true"
                          className={`h-3 w-3 ${item.unggulan ? "fill-current" : ""}`}
                        />
                        {item.unggulan ? "Sorotan" : "Biasa"}
                      </button>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <Link
                        to={`/admin/properti/${item.id}`}
                        className="inline-flex min-h-10 items-center text-[#2B687B] hover:underline"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/properti/${item.slug}`}
                        className="inline-flex min-h-10 items-center text-[#526770] hover:underline"
                      >
                        Pratinjau
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(item)}
                        className="inline-flex min-h-10 items-center text-[#DB1B1A] hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-white shadow-xs md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EAE2DE] bg-[#FFF7F5] text-[11px] font-semibold uppercase tracking-wider text-[#526770]">
                      <th className="px-5 py-4">Properti</th>
                      <th className="px-4 py-4">Tipe</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Harga</th>
                      <th className="px-4 py-4">Sorotan</th>
                      <th className="px-5 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE7]">
                    {filtered.map((item) => (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#FFF7F5]/70"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            {item.gallery[0] ? (
                              <img
                                src={item.gallery[0].url}
                                alt={item.title}
                                width={56}
                                height={42}
                                referrerPolicy="no-referrer"
                                className="h-11 w-14 shrink-0 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="h-11 w-14 shrink-0 rounded-xl bg-[#E8F4F3]" />
                            )}
                            <div className="min-w-0">
                              <p className="font-display font-bold text-[#18292F]">
                                {item.title}
                              </p>
                              <p className="text-xs text-[#526770]">
                                {item.lokasi || "Lokasi belum diisi"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-[#526770]">
                          {propertyTypeLabel(item.tipe)}
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-[#E8F4F3] px-3 py-1 text-[11px] font-semibold uppercase text-[#1C4856]">
                            {(item.status || "tersedia").replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-display font-bold tabular-nums text-[#DB1B1A]">
                          {formatRupiah(item.harga)}
                          {item.tujuan === "sewa" && item.harga ? (
                            <span className="ml-1 whitespace-nowrap font-sans text-[11px] font-medium text-[#526770]">
                              {formatRentalPeriod(item.periodeSewa, "slash")}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.unggulan}
                            aria-label={`Sorotan beranda untuk ${item.title}`}
                            onClick={() => void handleToggleFeatured(item)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              item.unggulan ? "bg-[#DB1B1A]" : "bg-[#D4CBC7]"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                                item.unggulan ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2 text-xs font-semibold">
                            <Link
                              to={`/admin/properti/${item.id}`}
                              className="rounded-full border border-[#E5DDD9] bg-[#FFF7F5] px-3 py-1.5 text-[#18292F] hover:border-[#2B687B] hover:text-[#2B687B] ask-press"
                            >
                              Edit
                            </Link>
                            <Link
                              to={`/properti/${item.slug}`}
                              aria-label={`Pratinjau ${item.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DDD9] text-[#526770] hover:border-[#18292F] hover:text-[#18292F] ask-press"
                            >
                              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(item)}
                              className="rounded-full px-2.5 py-1.5 text-[#DB1B1A] hover:bg-[#FFF0EF] ask-press"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Hapus Properti?"
        description={`Properti "${pendingDelete?.title || ""}" akan dipindahkan ke tempat sampah WordPress dan tidak lagi tampil di katalog publik.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
