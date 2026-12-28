import { useEffect, useState } from "react";
import { ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import {
  adminCreateUser,
  adminDeleteUser,
  adminListUsers,
  adminUpdateUserRole,
  getAdminToken,
  getAdminUser,
  type AdminManagedUser,
} from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Kelola Pengguna & Peran | Admin Amanah Selaras Karya" }];
}

const ROLE_LABELS: Record<string, string> = {
  administrator: "Administrator",
  editor: "Editor",
};

const INPUT_CLASS =
  "h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminManagedUser[]>([]);
  const [roles, setRoles] = useState<string[]>([
    "administrator",
    "editor",
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminManagedUser | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await adminListUsers();
    setItems(res.items);
    if (res.roles.length > 0) setRoles(res.roles);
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast("Kata sandi minimal 8 karakter.", "error");
      return;
    }
    setCreating(true);
    const res = await adminCreateUser({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });
    setCreating(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setRole("editor");
    toast("Pengguna baru berhasil ditambahkan.", "success");
    void load();
  };

  const handleRoleChange = async (user: AdminManagedUser, nextRole: string) => {
    setUpdatingId(user.id);
    const res = await adminUpdateUserRole(user.id, nextRole);
    setUpdatingId(null);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setItems((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
    );
    toast(`Peran ${user.name} diubah menjadi ${ROLE_LABELS[nextRole] || nextRole}.`, "success");
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await adminDeleteUser(pendingDelete.id);
    setDeleting(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setItems((prev) => prev.filter((u) => u.id !== pendingDelete.id));
    toast(`Pengguna "${pendingDelete.name}" telah dihapus.`, "success");
    setPendingDelete(null);
  };

  return (
    <AdminLayout eyebrow="Akses & Peran" title="Kelola Pengguna">
      {error ? (
        <div className="mb-4 rounded-2xl border border-[#F3C6C3] bg-[#FFF0EF] px-4 py-3 text-xs text-[#B51413]">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-[24px] border border-[#EAE2DE] bg-white shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#F0EAE7] px-5 py-4">
            <h2 className="font-display text-lg font-bold text-[#18292F]">
              Daftar Pengguna
            </h2>
            <Users aria-hidden="true" className="h-5 w-5 text-[#2B687B]" />
          </div>
          {loading ? (
            <p className="p-6 text-sm text-[#526770]">Memuat pengguna...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-[#526770]">
              Belum ada pengguna dengan akses dashboard.
            </p>
          ) : (
            <ul className="divide-y divide-[#F0EAE7]">
              {items.map((user) => (
                <li
                  key={user.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[#18292F]">
                      {user.name}
                      {user.isSelf ? (
                        <span className="ml-2 rounded-full bg-[#E8F4F3] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1C4856]">
                          Anda
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-[#526770]">{user.email}</p>
                    <p className="mt-0.5 text-[11px] text-[#526770]">
                      @{user.login}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <label className="sr-only" htmlFor={`role-${user.id}`}>
                      Peran {user.name}
                    </label>
                    <select
                      id={`role-${user.id}`}
                      value={user.role}
                      disabled={user.isSelf || updatingId === user.id}
                      onChange={(e) => void handleRoleChange(user, e.target.value)}
                      className="h-9 rounded-full border border-[#E3DAD6] bg-[#FFF7F5] px-3 text-xs font-semibold text-[#18292F] disabled:opacity-60"
                    >
                      {Array.from(new Set([...roles, user.role]))
                        .filter(Boolean)
                        .map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r] || r}
                          </option>
                        ))}
                    </select>
                    {!user.isSelf ? (
                      <button
                        type="button"
                        onClick={() => setPendingDelete(user)}
                        aria-label={`Hapus pengguna ${user.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#DB1B1A] hover:bg-[#FFF0EF] ask-press"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5">
          <section className="rounded-[24px] border border-[#EAE2DE] bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-2 border-b border-[#F0EAE7] pb-4">
              <h2 className="font-display text-lg font-bold text-[#18292F]">
                Tambah Pengguna
              </h2>
              <UserPlus aria-hidden="true" className="h-5 w-5 text-[#2B687B]" />
            </div>
            <form onSubmit={(e) => void handleCreate(e)} className="space-y-3.5">
              <div>
                <label
                  htmlFor="usr-name"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Nama lengkap
                </label>
                <input
                  id="usr-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama pengguna"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="usr-email"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Email
                </label>
                <input
                  id="usr-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@amanahselaraskarya.id"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="usr-password"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Kata sandi (min. 8 karakter)
                </label>
                <input
                  id="usr-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="usr-role"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Peran
                </label>
                <select
                  id="usr-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r] || r}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={creating}
                className="w-full"
              >
                <UserPlus aria-hidden="true" className="h-4 w-4" />
                {creating ? "Menyimpan..." : "Tambah Pengguna"}
              </Button>
              <p className="flex items-start gap-2 rounded-2xl bg-[#FFF7F5] p-3 text-[11px] leading-relaxed text-[#526770]">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#2B687B]"
                />
                Administrator dapat mengelola pengguna, pengaturan, dan data
                masuk; Editor fokus mengelola properti, artikel, dan FAQ.
              </p>
            </form>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Hapus Pengguna?"
        description={`Pengguna "${pendingDelete?.name || ""}" (${pendingDelete?.email || ""}) akan dihapus dan tidak dapat lagi masuk ke dashboard.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
