import { useState } from "react";
import { useNavigate, useOutletContext, useRevalidator } from "react-router";
import {
  CheckCircle2,
  ExternalLink,
  LogOut,
  MapPin,
  MessageCircle,
  Palette,
  Save,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { getWpBaseUrl, type BusinessSettings } from "~/lib/wp-api";
import {
  adminLogout,
  adminSaveSettings,
  adminUploadMedia,
  getAdminUser,
  isPreviewSession,
} from "~/lib/admin-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Pengaturan Kontak & Identitas | Admin Amanah Selaras Karya" }];
}

export default function AdminSettingsPage() {
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const { toast } = useToast();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [form, setForm] = useState<BusinessSettings>({
    ...settings,
    instagramUrl: settings.instagramUrl || "",
    facebookUrl: settings.facebookUrl || "",
    youtubeUrl: settings.youtubeUrl || "",
    logoUrl: settings.logoUrl || "",
  });
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const user = getAdminUser();
  const preview = isPreviewSession();
  const wpBase = getWpBaseUrl();
  const testWaUrl = buildWhatsAppUrl(
    form.whatsappNumber,
    form.whatsappDefaultMessage
  );

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingLogo(true);
    setError(null);
    const res = await adminUploadMedia(file);
    setUploadingLogo(false);
    if (res.error || !res.data?.url) {
      setError(res.error || "Gagal mengunggah logo.");
      return;
    }
    setForm((prev) => ({ ...prev, logoUrl: res.data!.url }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    const res = await adminSaveSettings(form);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      toast(res.error, "error");
      return;
    }
    setSavedMsg("Pengaturan kontak dan identitas berhasil disimpan.");
    toast("Pengaturan kontak & identitas berhasil disimpan.", "success");
    revalidator.revalidate();
  };

  const handleLogout = async () => {
    await adminLogout();
    navigate("/admin/login", { replace: true });
  };

  const q = search.trim().toLowerCase();
  const showWaCard =
    !q ||
    "whatsapp concierge pesan otomatis jam operasional privasi".includes(q);
  const showOfficeCard =
    !q ||
    "alamat kantor email media sosial instagram facebook youtube".includes(q);

  return (
    <AdminLayout
      eyebrow="Konfigurasi Perusahaan"
      title="Pengaturan Kontak & Identitas"
      actions={
        <Button
          type="submit"
          form="admin-settings-form"
          variant="primary"
          size="sm"
          disabled={saving}
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </Button>
      }
    >
      {/* Top Search Bar matching FigCraft Frame 10 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengaturan (WhatsApp, alamat, media sosial...)"
            aria-label="Cari pengaturan"
            className="min-h-11 w-full rounded border border-seafoam/60 bg-surface pl-9 pr-3 text-sm text-petrol"
          />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
          Konfigurasi Sistem
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-crimson/40 bg-crimson/5 px-4 py-3 text-xs font-medium text-crimson"
        >
          {error}
        </div>
      ) : null}

      {savedMsg ? (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-lg border border-seafoam bg-seafoam-soft px-4 py-3 text-xs font-semibold text-petrol"
        >
          <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      ) : null}

      {/* 2-Column Layout (60% / 40% matching FigCraft Frame 10) */}
      <form
        id="admin-settings-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* LEFT COLUMN (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Card 1: WhatsApp Concierge & Pesan Otomatis */}
          {showWaCard ? (
            <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-seafoam/40 pb-4">
                <div>
                  <h2 className="font-serif text-lg font-medium text-petrol">
                    WhatsApp Concierge & Pesan Otomatis
                  </h2>
                  <p className="mt-0.5 text-xs text-petrol-muted">
                    Digunakan untuk tombol WhatsApp mengambang, CTA Detail
                    Properti, dan halaman FAQ & Kontak.
                  </p>
                </div>
                <MessageCircle
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-petrol"
                />
              </div>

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
                      setForm({
                        ...form,
                        whatsappDefaultMessage: e.target.value,
                      })
                    }
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="st-privacy"
                    className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                  >
                    Pemberitahuan Privasi Formulir
                  </label>
                  <textarea
                    id="st-privacy"
                    rows={2}
                    value={form.privacyNotice}
                    onChange={(e) =>
                      setForm({ ...form, privacyNotice: e.target.value })
                    }
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                  />
                </div>
              </div>

              {testWaUrl ? (
                <div className="mt-4 flex justify-end">
                  <a
                    href={testWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-petrol hover:underline"
                  >
                    <span>Uji Tautan WhatsApp</span>
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : null}
            </section>
          ) : null}

          {/* Card 2: Alamat Kantor & Media Sosial */}
          {showOfficeCard ? (
            <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-seafoam/40 pb-4">
                <div>
                  <h2 className="font-serif text-lg font-medium text-petrol">
                    Alamat Kantor & Media Sosial
                  </h2>
                  <p className="mt-0.5 text-xs text-petrol-muted">
                    Informasi yang terisi akan tampil otomatis di halaman FAQ &
                    Kontak serta footer.
                  </p>
                </div>
                <MapPin
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-crimson"
                />
              </div>

              <div className="space-y-4">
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
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="halo@amanahselaraskarya.id"
                    className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                  />
                </div>

                <div>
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
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="Kosongkan jika belum dipublikasikan"
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-seafoam/30 pt-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="st-ig"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Instagram (Opsional)
                    </label>
                    <input
                      id="st-ig"
                      type="url"
                      value={form.instagramUrl || ""}
                      onChange={(e) =>
                        setForm({ ...form, instagramUrl: e.target.value })
                      }
                      placeholder="https://instagram.com/..."
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-xs text-petrol"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="st-fb"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Facebook (Opsional)
                    </label>
                    <input
                      id="st-fb"
                      type="url"
                      value={form.facebookUrl || ""}
                      onChange={(e) =>
                        setForm({ ...form, facebookUrl: e.target.value })
                      }
                      placeholder="https://facebook.com/..."
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-xs text-petrol"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="st-yt"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      YouTube / TikTok (Opsional)
                    </label>
                    <input
                      id="st-yt"
                      type="url"
                      value={form.youtubeUrl || ""}
                      onChange={(e) =>
                        setForm({ ...form, youtubeUrl: e.target.value })
                      }
                      placeholder="https://youtube.com/..."
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-xs text-petrol"
                    />
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {/* RIGHT COLUMN (5 cols — matching FigCraft Frame 10) */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:col-span-5">
          {/* Card 1: Identitas Brand & Logo */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="mb-5 flex items-center justify-between gap-2 border-b border-seafoam/40 pb-4">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Identitas Brand & Logo
              </h2>
              <Palette aria-hidden="true" className="h-5 w-5 text-petrol" />
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-petrol p-4 text-white">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-canvas p-1.5">
                <img
                  src={form.logoUrl || "/images/logo-ask.png"}
                  alt="Logo Amanah Selaras Karya"
                  width={36}
                  height={36}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <div>
                <p className="font-serif text-sm font-semibold tracking-wide">
                  AMANAH SELARAS KARYA
                </p>
                <p className="text-[11px] text-seafoam-light">PROPERTIES</p>
              </div>
            </div>

            <div className="mt-4">
              <label className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded border border-seafoam/70 bg-seafoam-soft px-4 text-xs font-semibold text-petrol hover:bg-seafoam/40">
                <Upload aria-hidden="true" className="h-4 w-4" />
                <span>{uploadingLogo ? "Mengunggah..." : "Unggah Logo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingLogo}
                  onChange={(e) => void handleUploadLogo(e)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="mt-5 border-t border-seafoam/30 pt-4">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-petrol-muted">
                Palet Warna Brand Terkunci
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded border border-seafoam/50 p-2">
                  <div className="h-6 rounded border border-seafoam/40 bg-canvas" />
                  <p className="mt-1 font-mono text-[11px] text-petrol">
                    #FFF7F5
                  </p>
                </div>
                <div className="rounded border border-seafoam/50 p-2">
                  <div className="h-6 rounded bg-petrol" />
                  <p className="mt-1 font-mono text-[11px] text-petrol">
                    #2B687B
                  </p>
                </div>
                <div className="rounded border border-seafoam/50 p-2">
                  <div className="h-6 rounded bg-seafoam" />
                  <p className="mt-1 font-mono text-[11px] text-petrol">
                    #8CC7C3
                  </p>
                </div>
                <div className="rounded border border-seafoam/50 p-2">
                  <div className="h-6 rounded bg-crimson" />
                  <p className="mt-1 font-mono text-[11px] text-petrol">
                    #DB1B1A
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Keamanan Akun Admin */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-seafoam/40 pb-4">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Keamanan Akun Admin
              </h2>
              <ShieldCheck aria-hidden="true" className="h-5 w-5 text-petrol" />
            </div>

            <div className="rounded-lg border border-seafoam/50 bg-canvas p-4 text-xs">
              <p className="font-semibold text-petrol">
                {user?.name || "Administrator"}
              </p>
              <p className="mt-0.5 text-petrol-muted">
                {user?.email || "Akun WordPress Administrator"}
              </p>
              <p className="mt-2 text-[11px] text-petrol-muted">
                {preview
                  ? "Mode Pratinjau aktif (tanpa token WordPress)."
                  : "Autentikasi Bearer token terenkripsi SHA-256 aktif (masa berlaku 24 jam)."}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {wpBase ? (
                <Button asChild variant="outline" size="sm" className="w-full">
                  <a
                    href={`${wpBase}/wp-admin/profile.php`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Kelola Kata Sandi di WordPress
                  </a>
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleLogout()}
                className="w-full border-crimson/50 text-crimson hover:bg-crimson/10"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                Keluar dari Sesi Admin
              </Button>
            </div>
          </section>
        </aside>
      </form>
    </AdminLayout>
  );
}
