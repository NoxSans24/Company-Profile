import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  adminListInquiries,
  adminUpdateInquiryStatus,
  getAdminToken,
  getAdminUser,
  type AdminInquiry,
} from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { SlidingTabs } from "~/components/sliding-tabs";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";
import { escapeCsvCell, formatDateSafe } from "~/lib/utils";

export function meta() {
  return [{ title: "Survei & Titip Jual | Admin Amanah Selaras Karya" }];
}

export default function AdminInquiriesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminInquiry[]>([]);
  const [selected, setSelected] = useState<AdminInquiry | null>(null);
  const [filter, setFilter] = useState<string>("semua");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getAdminToken() || !getAdminUser()?.canManage) {
      setLoading(false);
      return;
    }
    void (async () => {
      setLoading(true);
      const res = await adminListInquiries();
      setItems(res.items);
      setError(res.error);
      if (res.items[0]) setSelected(res.items[0]);
      setLoading(false);
    })();
  }, []);

  const filtered = items.filter((item) => {
    if (filter === "semua") return true;
    return item.status === filter;
  });

  useEffect(() => {
    if (!selected || !filtered.some((x) => x.id === selected.id)) {
      setSelected(filtered[0] ?? null);
    }
  }, [filter, items]);

  const handleStatusChange = async (newStatus: string) => {
    if (!selected) return;
    setSaving(true);
    const res = await adminUpdateInquiryStatus(selected.id, newStatus);
    setSaving(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setItems((prev) =>
      prev.map((x) => (x.id === selected.id ? { ...x, status: newStatus } : x))
    );
    setSelected({ ...selected, status: newStatus });
    toast("Status permintaan berhasil diperbarui.", "success");
  };

  const handleExportCsv = () => {
    const header = ["ID", "Judul", "Status", "Tanggal", "Detail"];
    const rows = items.map((i) => [
      escapeCsvCell(i.id),
      escapeCsvCell(i.title),
      escapeCsvCell(i.status),
      escapeCsvCell(i.createdAt),
      escapeCsvCell(i.content),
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          Ekspor CSV
        </Button>
      }
    >
      {/* Status Sliding Tabs matching public site */}
      <div className="no-scrollbar mb-6 min-w-0 max-w-full overflow-x-auto pb-1">
        <SlidingTabs<string>
          ariaLabel="Filter status permintaan"
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "semua", label: `Semua (${items.length})` },
            { id: "baru", label: "Baru" },
            { id: "dihubungi", label: "Dihubungi" },
            { id: "terjadwal", label: "Terjadwal" },
            { id: "selesai", label: "Selesai" },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-white shadow-xs lg:col-span-7">
          {loading ? (
            <p className="p-6 text-sm text-[#526770]">Memuat permintaan...</p>
          ) : error ? (
            <p role="alert" className="p-6 text-sm text-[#DB1B1A]">
              {error}
            </p>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-sm text-[#526770]">
              Belum ada permintaan pada kategori ini.
            </p>
          ) : (
            <ul className="divide-y divide-[#F0EAE7]">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors ${
                      selected?.id === item.id
                        ? "bg-[#E8F4F3]/75"
                        : "hover:bg-[#FFF7F5]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#18292F]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs tabular-nums text-[#526770]">
                        {formatDateSafe(item.createdAt) || "-"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#FFF7F5] border border-[#E5DDD9] px-3 py-1 text-[11px] font-semibold uppercase text-[#1C4856]">
                      {item.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="rounded-[24px] border border-[#EAE2DE] bg-white p-6 shadow-xs lg:col-span-5">
          {selected ? (
            <div className="space-y-5">
              <div>
                <p className="font-editorial text-xl leading-none text-[#2B687B]">
                  Detail Permintaan #{selected.id}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-bold text-[#18292F]">
                  {selected.title}
                </h2>
              </div>

              <div className="rounded-[18px] border border-[#EAE2DE] bg-[#FFF7F5] p-4">
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#18292F]">
                  {selected.content}
                </pre>
              </div>

              <div>
                <label
                  htmlFor="inq-status"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Perbarui Status Tindak Lanjut
                </label>
                <select
                  id="inq-status"
                  value={selected.status}
                  disabled={saving}
                  onChange={(e) => void handleStatusChange(e.target.value)}
                  className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] focus:border-[#2B687B]"
                >
                  <option value="baru">Baru</option>
                  <option value="dihubungi">Dihubungi</option>
                  <option value="terjadwal">Terjadwal</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#526770]">
              Pilih salah satu permintaan di sebelah kiri untuk melihat detail.
            </p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
