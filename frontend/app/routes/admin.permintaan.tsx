import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  adminListInquiries,
  adminUpdateInquiryStatus,
  type AdminInquiry,
} from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Survei & Titip Jual | Admin Amanah Selaras Karya" }];
}

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<AdminInquiry[]>([]);
  const [selected, setSelected] = useState<AdminInquiry | null>(null);
  const [filter, setFilter] = useState<string>("semua");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const res = await adminListInquiries();
      setItems(res.items);
      if (res.items[0]) setSelected(res.items[0]);
      setLoading(false);
    })();
  }, []);

  const filtered = items.filter((item) => {
    if (filter === "semua") return true;
    return item.status === filter;
  });

  const handleStatusChange = async (newStatus: string) => {
    if (!selected) return;
    setSaving(true);
    await adminUpdateInquiryStatus(selected.id, newStatus);
    setItems((prev) =>
      prev.map((x) => (x.id === selected.id ? { ...x, status: newStatus } : x))
    );
    setSelected({ ...selected, status: newStatus });
    setSaving(false);
  };

  const handleExportCsv = () => {
    const header = ["ID", "Judul", "Status", "Tanggal", "Detail"];
    const rows = items.map((i) => [
      String(i.id),
      `"${i.title.replace(/"/g, '""')}"`,
      i.status,
      i.createdAt,
      `"${i.content.replace(/\n/g, " | ").replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "permintaan-amanah-selaras-karya.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout
      eyebrow="Antrean Survei Lokasi & Titip Jual"
      title="Permintaan Survei & Titip Jual"
      actions={
        <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
          <Download aria-hidden="true" className="h-4 w-4" />
          Ekspor CSV
        </Button>
      }
    >
      {/* Status Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { key: "semua", label: `Semua (${items.length})` },
          { key: "baru", label: "Baru" },
          { key: "dihubungi", label: "Dihubungi" },
          { key: "terjadwal", label: "Terjadwal" },
          { key: "selesai", label: "Selesai" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setFilter(t.key)}
            className={`min-h-10 rounded px-3.5 text-xs font-semibold transition-colors ${
              filter === t.key
                ? "bg-petrol text-white"
                : "border border-seafoam/60 bg-surface text-petrol hover:bg-seafoam-soft"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="overflow-hidden rounded-lg border border-seafoam/60 bg-surface lg:col-span-7">
          {loading ? (
            <p className="p-6 text-sm text-petrol-muted">Memuat permintaan...</p>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-sm text-petrol-muted">
              Belum ada permintaan pada kategori ini.
            </p>
          ) : (
            <ul className="divide-y divide-seafoam/30">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors ${
                      selected?.id === item.id
                        ? "bg-seafoam-soft"
                        : "hover:bg-canvas/70"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-petrol">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-petrol-muted">
                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span className="rounded bg-canvas px-2.5 py-1 text-[11px] font-semibold uppercase text-petrol">
                      {item.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="rounded-lg border border-seafoam/60 bg-surface p-6 lg:col-span-5">
          {selected ? (
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-crimson">
                Detail Permintaan #{selected.id}
              </p>
              <h2 className="font-serif text-xl font-medium text-petrol">
                {selected.title}
              </h2>

              <div className="rounded bg-canvas p-4">
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-petrol">
                  {selected.content}
                </pre>
              </div>

              <div>
                <label
                  htmlFor="inq-status"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Perbarui Status Tindak Lanjut
                </label>
                <select
                  id="inq-status"
                  value={selected.status}
                  disabled={saving}
                  onChange={(e) => void handleStatusChange(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                >
                  <option value="baru">Baru</option>
                  <option value="dihubungi">Dihubungi</option>
                  <option value="terjadwal">Terjadwal</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
            </div>
          ) : (
            <p className="text-sm text-petrol-muted">
              Pilih salah satu permintaan di sebelah kiri untuk melihat detail.
            </p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
