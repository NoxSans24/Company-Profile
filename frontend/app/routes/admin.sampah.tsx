import { useEffect, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import {
  adminDeleteTrashItem,
  adminListTrash,
  adminRestoreTrashItem,
  getAdminToken,
  getAdminUser,
  type AdminTrashItem,
} from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { SlidingTabs } from "~/components/sliding-tabs";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Tempat Sampah | Admin Amanah Selaras Karya" }];
}

type TrashFilter = "semua" | AdminTrashItem["type"];

const TYPE_LABELS: Record<AdminTrashItem["type"], string> = {
  properti: "Properti",
  artikel: "Artikel",
  faq: "FAQ",
};

function formatDate(iso: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export default function AdminTrashPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminTrashItem[]>([]);
  const [filter, setFilter] = useState<TrashFilter>("semua");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminTrashItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await adminListTrash();
    setItems(res.items);
    setError(res.error);
    setLoading(false);
  };

  useEffect(() => {
    if (!getAdminToken() || !getAdminUser()?.canManage) {
      setLoading(false);
      return;
    }
    void load();
  }, []);

  const filtered = items.filter((item) => filter === "semua" || item.type === filter);
  const countOf = (type: AdminTrashItem["type"]) =>
    items.filter((item) => item.type === type).length;

  const handleRestore = async (item: AdminTrashItem) => {
    const key = `${item.type}-${item.id}`;
    setRestoringId(key);
    const res = await adminRestoreTrashItem({ id: item.id, type: item.type });
    setRestoringId(null);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setItems((prev) =>
      prev.filter((x) => !(x.id === item.id && x.type === item.type))
    );
    toast(`"${item.title}" berhasil dipulihkan.`, "success");
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await adminDeleteTrashItem({
      id: pendingDelete.id,
      type: pendingDelete.type,
    });
    setDeleting(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setItems((prev) =>
      prev.filter(
        (x) => !(x.id === pendingDelete.id && x.type === pendingDelete.type)
      )
    );
    toast(`"${pendingDelete.title}" dihapus permanen.`, "success");
    setPendingDelete(null);
  };

  return (
    <AdminLayout
      eyebrow="Pemulihan Data Terhapus"
      title="Tempat Sampah"
    >
      <div className="no-scrollbar mb-6 min-w-0 max-w-full overflow-x-auto pb-1">
        <SlidingTabs<TrashFilter>
          ariaLabel="Filter jenis data di tempat sampah"
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "semua", label: `Semua (${items.length})` },
            { id: "properti", label: `Properti (${countOf("properti")})` },
            { id: "artikel", label: `Artikel (${countOf("artikel")})` },
            { id: "faq", label: `FAQ (${countOf("faq")})` },
          ]}
        />
      </div>

      {error ? (
        <div className="mb-4 rounded-2xl border border-[#F3C6C3] bg-[#FFF0EF] px-4 py-3 text-xs text-[#B51413]">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-white shadow-xs">
        {loading ? (
          <p className="p-6 text-sm text-[#526770]">Memuat tempat sampah...</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-[#526770]">
            Tempat sampah kosong untuk kategori ini.
          </p>
        ) : (
          <ul className="divide-y divide-[#F0EAE7]">
            {filtered.map((item) => {
              const key = `${item.type}-${item.id}`;
              return (
                <li
                  key={key}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#E8F4F3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1C4856]">
                        {TYPE_LABELS[item.type]}
                      </span>
                      <span className="text-[11px] text-[#526770]">
                        Dihapus {formatDate(item.trashedAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-display text-sm font-bold text-[#18292F]">
                      {item.title || "(Tanpa judul)"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleRestore(item)}
                      disabled={restoringId === key}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-3.5 text-xs font-semibold text-[#1C4856] hover:bg-[#D5EBE8] disabled:opacity-60 ask-press"
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      {restoringId === key ? "Memulihkan..." : "Pulihkan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(item)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#DB1B1A] hover:bg-[#FFF0EF] ask-press"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      Hapus Permanen
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Hapus Permanen?"
        description={`"${pendingDelete?.title || ""}" akan dihapus permanen dan tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Permanen"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
