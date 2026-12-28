import { useEffect, useState } from "react";
import { History } from "lucide-react";
import {
  adminListActivity,
  getAdminToken,
  getAdminUser,
  type AdminActivityItem,
} from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";

export function meta() {
  return [{ title: "Log Aktivitas Admin | Amanah Selaras Karya" }];
}

const ACTION_LABELS: Record<string, string> = {
  login: "Masuk dashboard",
  "property.create": "Menambah properti",
  "property.update": "Mengubah properti",
  "property.delete": "Memindahkan properti ke tempat sampah",
  "property.restore": "Memulihkan properti",
  "property.force_delete": "Menghapus permanen properti",
  "article.create": "Menulis artikel",
  "article.update": "Mengubah artikel",
  "article.delete": "Memindahkan artikel ke tempat sampah",
  "article.restore": "Memulihkan artikel",
  "article.force_delete": "Menghapus permanen artikel",
  "faq.create": "Menambah FAQ",
  "faq.delete": "Memindahkan FAQ ke tempat sampah",
  "faq.restore": "Memulihkan FAQ",
  "faq.force_delete": "Menghapus permanen FAQ",
  "inquiry.update": "Mengubah status permintaan",
  "content.update": "Memperbarui konten web",
  "settings.update": "Memperbarui pengaturan kontak",
  "media.upload": "Mengunggah media",
  "password.change": "Mengubah kata sandi",
  "user.create": "Menambah pengguna",
  "user.role": "Mengubah peran pengguna",
  "user.delete": "Menghapus pengguna",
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

export default function AdminActivityPage() {
  const [items, setItems] = useState<AdminActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getAdminToken() || !getAdminUser()?.canManage) {
      setLoading(false);
      return;
    }
    void (async () => {
      const res = await adminListActivity();
      setItems(res.items);
      setError(res.error);
      setLoading(false);
    })();
  }, []);

  return (
    <AdminLayout eyebrow="Jejak Perubahan Data" title="Log Aktivitas Admin">
      {error ? (
        <div className="mb-4 rounded-2xl border border-[#F3C6C3] bg-[#FFF0EF] px-4 py-3 text-xs text-[#B51413]">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-white shadow-xs">
        {loading ? (
          <p className="p-6 text-sm text-[#526770]">Memuat log aktivitas...</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <History aria-hidden="true" className="h-6 w-6 text-[#2B687B]" />
            <p className="text-sm text-[#526770]">
              Belum ada aktivitas admin yang tercatat.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F0EAE7]">
            {items.map((item, idx) => (
              <li
                key={`${item.at}-${idx}`}
                className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#18292F]">
                    {ACTION_LABELS[item.action] || item.action}
                  </p>
                  {item.detail ? (
                    <p className="mt-0.5 break-words text-xs text-[#526770]">
                      {item.detail}
                    </p>
                  ) : null}
                  <p className="mt-1 text-[11px] text-[#526770]">
                    Oleh {item.user || "Sistem"}
                    {item.login ? ` (@${item.login})` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-[11px] tabular-nums text-[#526770]">
                  {formatDate(item.at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
}
