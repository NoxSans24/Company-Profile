import { useState } from "react";
import { useOutletContext } from "react-router";
import { CheckCircle2 } from "lucide-react";
import type { BusinessSettings } from "~/lib/wp-api";
import { adminSaveSettings } from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Pengaturan Kontak & Identitas | Admin Amanah Selaras Karya" }];
}

export default function AdminSettingsPage() {
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [form, setForm] = useState<BusinessSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    const res = await adminSaveSettings(form);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSavedMsg("Pengaturan kontak dan identitas berhasil disimpan.");
  };

  return (
    <AdminLayout
      eyebrow="Konfigurasi Perusahaan"
      title="Pengaturan Kontak & Identitas"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg border border-seafoam/60 bg-surface p-6 sm:p-8 lg:col-span-8"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="st-wa"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Nomor WhatsApp Resmi (format 628...)
              </label>
              <input
                id="st-wa"
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm({ ...form, whatsappNumber: e.target.value })
                }
                placeholder="62812xxxxxxxx"
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
              />
            </div>

            <div>
              <label
                htmlFor="st-email"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Email Resmi
              </label>
              <input
                id="st-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="st-hours"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Jam Operasional
              </label>
              <input
                id="st-hours"
                value={form.officeHours}
                onChange={(e) =>
                  setForm({ ...form, officeHours: e.target.value })
                }
                placeholder="Senin - Minggu, 09.00 - 18.00 WIB"
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="st-addr"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Alamat Kantor
              </label>
              <textarea
                id="st-addr"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="st-msg"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Template Pesan Otomatis WhatsApp
              </label>
              <textarea
                id="st-msg"
                rows={2}
                value={form.whatsappDefaultMessage}
                onChange={(e) =>
                  setForm({ ...form, whatsappDefaultMessage: e.target.value })
                }
                className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-xs text-crimson">
              {error}
            </p>
          ) : null}
          {savedMsg ? (
            <p
              role="status"
              className="flex items-center gap-2 text-xs font-semibold text-petrol"
            >
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {savedMsg}
            </p>
          ) : null}

          <div className="flex justify-end border-t border-seafoam/40 pt-5">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Pengaturan"}
            </Button>
          </div>
        </form>

        {/* Right Brand Identity Preview (matching FigCraft 10 Admin) */}
        <div className="space-y-4 rounded-lg border border-seafoam/60 bg-surface p-6 lg:col-span-4">
          <h2 className="font-serif text-lg font-medium text-petrol">
            Identitas Brand & Palet Terkunci
          </h2>
          <div className="flex items-center gap-3 rounded-lg bg-petrol p-4 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-canvas p-1">
              <img
                src="/images/logo-ask.png"
                alt="Logo Amanah Selaras Karya"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </div>
            <div>
              <p className="font-serif text-sm font-semibold">
                AMANAH SELARAS KARYA
              </p>
              <p className="text-[11px] text-seafoam-light">PROPERTIES</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
            <div className="rounded border border-seafoam/50 p-2.5">
              <div className="h-6 rounded bg-canvas border border-seafoam/40" />
              <p className="mt-1 font-mono text-[11px] text-petrol">#FFF7F5</p>
            </div>
            <div className="rounded border border-seafoam/50 p-2.5">
              <div className="h-6 rounded bg-petrol" />
              <p className="mt-1 font-mono text-[11px] text-petrol">#2B687B</p>
            </div>
            <div className="rounded border border-seafoam/50 p-2.5">
              <div className="h-6 rounded bg-seafoam" />
              <p className="mt-1 font-mono text-[11px] text-petrol">#8CC7C3</p>
            </div>
            <div className="rounded border border-seafoam/50 p-2.5">
              <div className="h-6 rounded bg-crimson" />
              <p className="mt-1 font-mono text-[11px] text-petrol">#DB1B1A</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
