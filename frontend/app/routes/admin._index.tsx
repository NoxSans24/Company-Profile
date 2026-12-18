import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Plus, Search } from "lucide-react";
import {
  adminDeleteProperty,
  adminListInquiries,
  adminListProperties,
  adminSaveProperty,
} from "~/lib/admin-api";
import type { PropertyItem } from "~/lib/wp-api";
import { formatRupiah, propertyTypeLabel } from "~/lib/utils";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Manajemen Properti & Unit | Admin Amanah Selaras Karya" }];
}

export default function AdminPropertiesPage() {
  const [items, setItems] = useState<PropertyItem[]>([]);
  const [leadCount, setLeadCount] = useState(0);
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [tujuanFilter, setTujuanFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [propRes, inqRes] = await Promise.all([
      adminListProperties(),
      adminListInquiries(),
    ]);
    setItems(propRes.items);
    setError(propRes.error);
    setLeadCount(inqRes.items.length);
    setLoading(false);
  };

  useEffect(() => {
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

  const totalValue = items.reduce((acc, p) => acc + (p.harga ?? 0), 0);
  const featuredCount = items.filter((p) => p.unggulan).length;

  const handleToggleFeatured = async (item: PropertyItem) => {
    const next = !item.unggulan;
    setItems((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, unggulan: next } : p))
    );
    await adminSaveProperty(String(item.id), { ...item, unggulan: next });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Arsipkan / hapus properti ini?")) return;
    await adminDeleteProperty(id);
    setItems((prev) => prev.filter((p) => p.id !== id));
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
      {/* 4 KPI Cards (matching FigCraft 06 Admin) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-seafoam/60 bg-surface p-5">
          <p className="text-xs font-medium text-petrol-muted">
            Total Portofolio
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-petrol">
            {items.length} Unit
          </p>
        </div>
        <div className="rounded-lg border border-seafoam/60 bg-surface p-5">
          <p className="text-xs font-medium text-petrol-muted">
            Nilai Portofolio Aktif
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-crimson">
            {formatRupiah(totalValue)}
          </p>
        </div>
        <div className="rounded-lg border border-seafoam/60 bg-surface p-5">
          <p className="text-xs font-medium text-petrol-muted">
            Survei & Titip Jual
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-petrol">
            {leadCount} Leads
          </p>
        </div>
        <div className="rounded-lg border border-seafoam/60 bg-surface p-5">
          <p className="text-xs font-medium text-petrol-muted">
            Hot Listing Aktif
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-petrol">
            {featuredCount} Unit
          </p>
        </div>
      </div>

      {/* Search & Filter Bar (matching FigCraft Frame 06) */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative w-full max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama properti, lokasi, atau tipe"
              aria-label="Cari properti"
              className="min-h-11 w-full rounded border border-seafoam/60 bg-surface pl-9 pr-3 text-sm text-petrol"
            />
          </div>

          <select
            aria-label="Filter lokasi"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="min-h-11 rounded border border-seafoam/60 bg-surface px-3 text-sm text-petrol"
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
            className="min-h-11 rounded border border-seafoam/60 bg-surface px-3 text-sm text-petrol"
          >
            <option value="">Dijual & Disewa</option>
            <option value="jual">Dijual</option>
            <option value="sewa">Disewa</option>
          </select>
        </div>

        <p className="text-xs text-petrol-muted">
          Menampilkan {filtered.length} dari {items.length} unit aktif
        </p>
      </div>

      {/* Property Table */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-seafoam/60 bg-surface">
        {loading ? (
          <p className="p-6 text-sm text-petrol-muted">Memuat properti...</p>
        ) : error ? (
          <div role="alert" className="space-y-2 p-6 text-sm text-crimson">
            <p>{error}</p>
            <Link
              to="/admin/login"
              className="inline-block text-xs font-semibold text-petrol underline"
            >
              Sesi kedaluwarsa? Klik di sini untuk login ulang
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-petrol-muted">
            Belum ada properti yang cocok.
          </p>
        ) : (
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-seafoam/40 bg-canvas text-[11px] font-semibold uppercase tracking-wider text-petrol-muted">
                <th className="px-5 py-3.5">Properti</th>
                <th className="px-4 py-3.5">Tipe</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Harga</th>
                <th className="px-4 py-3.5">Sorotan</th>
                <th className="px-4 py-3.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-seafoam/30">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-canvas/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {item.gallery[0] ? (
                        <img
                          src={item.gallery[0].url}
                          alt={item.title}
                          width={48}
                          height={36}
                          referrerPolicy="no-referrer"
                          className="h-10 w-12 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-12 shrink-0 rounded bg-seafoam-soft" />
                      )}
                      <div>
                        <p className="font-semibold text-petrol">{item.title}</p>
                        <p className="text-xs text-petrol-muted">
                          {item.lokasi || "Lokasi belum diisi"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs text-petrol-muted">
                    {propertyTypeLabel(item.tipe)}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded bg-seafoam-soft px-2.5 py-1 text-[11px] font-semibold uppercase text-petrol">
                      {item.status || "tersedia"}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-serif font-semibold text-crimson">
                    {formatRupiah(item.harga)}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.unggulan}
                      aria-label={`Sorotan beranda untuk ${item.title}`}
                      onClick={() => void handleToggleFeatured(item)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        item.unggulan ? "bg-crimson" : "bg-seafoam/50"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          item.unggulan ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <Link
                        to={`/admin/properti/${item.id}`}
                        className="text-petrol hover:underline"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/properti/${item.slug}`}
                        className="text-petrol-muted hover:underline"
                      >
                        Pratinjau
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="text-crimson hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
