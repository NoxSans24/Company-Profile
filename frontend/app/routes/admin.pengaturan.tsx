import { useState } from "react";
import { useNavigate, useOutletContext, useRevalidator } from "react-router";
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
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
  adminChangePassword,
  adminLogout,
  adminSaveSettings,
  adminUploadMedia,
  getAdminUser,
  isPreviewSession,
} from "~/lib/admin-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import { AdminLayout } from "~/components/admin/admin-layout";
import { BrandLogoImg } from "~/components/brand-logo-img";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Pengaturan Kontak & Identitas | Admin Amanah Selaras Karya" }];
}

const INPUT_CLASS =
  "h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";
const TEXTAREA_CLASS =
  "w-full rounded-[18px] border border-[#E6DDD9] bg-[#FFF7F5] px-4 py-3 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";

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
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [changingPw, setChangingPw] = useState(false);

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

  const handleChangePassword = async () => {
    if (pwNew.length < 8) {
      toast("Kata sandi baru minimal 8 karakter.", "error");
      return;
    }
    if (pwNew !== pwConfirm) {
      toast("Konfirmasi kata sandi baru tidak cocok.", "error");
      return;
    }
    if (pwNew === pwCurrent) {
      toast("Kata sandi baru harus berbeda dari kata sandi saat ini.", "error");
      return;
    }
    setChangingPw(true);
    const res = await adminChangePassword(pwCurrent, pwNew);
    setChangingPw(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setPwCurrent("");
    setPwNew("");
    setPwConfirm("");
    toast("Kata sandi berhasil diubah. Sesi lain telah dikeluarkan.", "success");
  };

  const q = search.trim().toLowerCase();
  const showWaCard =
    !q ||
    "whatsapp concierge pesan otomatis jam operasional privasi".includes(q);
  const showOfficeCard =
    !q ||
    "alamat kantor email media sosial instagram facebook youtube".includes(q);
  const showPasswordCard =
    !q || "kata sandi password keamanan akun ganti".includes(q);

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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B687B]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengaturan (WhatsApp, alamat, sosmed...)"
            aria-label="Cari pengaturan"
            className="h-11 w-full rounded-full border border-[#E6DDD9] bg-white pl-10 pr-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]"
          />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#526770]">
          Konfigurasi Sistem
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#F5C5C4] bg-[#FFF0EF] px-4 py-3 text-xs font-medium text-[#DB1B1A]"
        >
          {error}
        </div>
      ) : null}

      {savedMsg ? (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-2xl border border-[#CFE4E2] bg-[#E8F4F3] px-4 py-3 text-xs font-semibold text-[#1C4856]"
        >
          <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      ) : null}

      <form
        id="admin-settings-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* LEFT COLUMN (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {showWaCard ? (
            <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#F0EAE7] pb-4">
                <div>
                  <p className="font-editorial text-xl leading-none text-[#2B687B]">
                    Saluran Cepat
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                    WhatsApp Concierge & Pesan Otomatis
                  </h2>
                  <p className="mt-0.5 text-xs text-[#526770]">
                    Digunakan pada tombol WhatsApp mengambang, CTA Detail
                    Properti, dan halaman Kontak.
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EF] text-[#DB1B1A]">
                  <MessageCircle aria-hidden="true" className="h-5 w-5" />
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="st-wa"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Nomor WhatsApp Resmi (628...)
                  </label>
                  <input
                    id="st-wa"
                    value={form.whatsappNumber}
                    onChange={(e) =>
                      setForm({ ...form, whatsappNumber: e.target.value })
                    }
                    placeholder="62812xxxxxxxx"
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="st-hours"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Jam Operasional
                  </label>
                  <input
                    id="st-hours"
                    value={form.officeHours}
                    onChange={(e) =>
                      setForm({ ...form, officeHours: e.target.value })
                    }
                    placeholder="Senin - Sabtu, 08.30 - 17.30 WIB"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="st-msg"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="st-privacy"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>

              {testWaUrl ? (
                <div className="mt-4 flex justify-end">
                  <a
                    href={testWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[#2B687B] hover:text-[#DB1B1A]"
                  >
                    <span>Uji Tautan WhatsApp</span>
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : null}
            </section>
          ) : null}

          {showOfficeCard ? (
            <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#F0EAE7] pb-4">
                <div>
                  <p className="font-editorial text-xl leading-none text-[#2B687B]">
                    Lokasi & Kanal Resmi
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                    Alamat Kantor & Media Sosial
                  </h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E8F4F3] text-[#2B687B]">
                  <MapPin aria-hidden="true" className="h-5 w-5" />
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="st-email"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="st-addr"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-[#F0EAE7] pt-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="st-ig"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-3.5 text-xs text-[#18292F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="st-fb"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-3.5 text-xs text-[#18292F]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="st-yt"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-3.5 text-xs text-[#18292F]"
                    />
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {/* RIGHT COLUMN (5 cols) */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between gap-2 border-b border-[#F0EAE7] pb-4">
              <h2 className="font-display text-lg font-bold text-[#18292F]">
                Identitas Brand & Logo
              </h2>
              <Palette aria-hidden="true" className="h-5 w-5 text-[#2B687B]" />
            </div>

            <div className="flex items-center justify-center rounded-[20px] border border-[#EAE2DE] bg-[#FFF7F5] p-5">
              <BrandLogoImg
                src={form.logoUrl}
                alt="Logo PT Amanah Selaras Karya"
                width={182}
                height={60}
                className="h-12 w-auto max-w-full object-contain mix-blend-multiply"
              />
            </div>

            <div className="mt-4">
              <label className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-4 text-xs font-semibold text-[#1C4856] hover:bg-[#D5EBE8] ask-press">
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

            <div className="mt-5 border-t border-[#F0EAE7] pt-4">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#526770]">
                Palet Warna Brand
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {[
                  { hex: "#FFF7F5", cls: "bg-[#FFF7F5] border border-[#E5DDD9]" },
                  { hex: "#2B687B", cls: "bg-[#2B687B]" },
                  { hex: "#8CC7C3", cls: "bg-[#8CC7C3]" },
                  { hex: "#DB1B1A", cls: "bg-[#DB1B1A]" },
                ].map((c) => (
                  <div
                    key={c.hex}
                    className="rounded-2xl border border-[#EAE2DE] p-2"
                  >
                    <div className={`h-6 rounded-xl ${c.cls}`} />
                    <p className="mt-1.5 text-center font-mono text-[11px] font-medium text-[#18292F]">
                      {c.hex}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {showPasswordCard ? (
            <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#F0EAE7] pb-4">
                <h2 className="font-display text-lg font-bold text-[#18292F]">
                  Ganti Kata Sandi
                </h2>
                <KeyRound aria-hidden="true" className="h-5 w-5 text-[#2B687B]" />
              </div>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="st-pw-current"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Kata sandi saat ini
                  </label>
                  <input
                    id="st-pw-current"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={pwCurrent}
                    onChange={(e) => setPwCurrent(e.target.value)}
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-3.5 text-xs text-[#18292F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="st-pw-new"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Kata sandi baru (min. 8 karakter)
                  </label>
                  <input
                    id="st-pw-new"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)}
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-3.5 text-xs text-[#18292F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="st-pw-confirm"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Ulangi kata sandi baru
                  </label>
                  <input
                    id="st-pw-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={pwConfirm}
                    onChange={(e) => setPwConfirm(e.target.value)}
                    className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-3.5 text-xs text-[#18292F]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleChangePassword()}
                  disabled={changingPw}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1C4856] px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#18292F] disabled:opacity-60 ask-press"
                >
                  <KeyRound aria-hidden="true" className="h-4 w-4" />
                  <span>{changingPw ? "Menyimpan..." : "Simpan Kata Sandi"}</span>
                </button>
              </div>
            </section>
          ) : null}

          <section className="rounded-[26px] bg-[#1C4856] p-6 text-white shadow-lg shadow-[#18292F]/10">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/15 pb-4">
              <div>
                <p className="font-editorial text-xl leading-none text-[#8CC7C3]">
                  Sesi Aktif
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-white">
                  Keamanan Akun Admin
                </h2>
              </div>
              <ShieldCheck aria-hidden="true" className="h-5 w-5 text-[#8CC7C3]" />
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs">
              <p className="font-bold text-white">
                {user?.name || "Administrator"}
              </p>
              <p className="mt-0.5 text-white/75">
                {user?.email || "Akun WordPress Administrator"}
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-white/70">
                {preview
                  ? "Mode Pratinjau aktif (tanpa token WordPress)."
                  : "Autentikasi Bearer token terenkripsi SHA-256 aktif (masa berlaku 24 jam)."}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {wpBase ? (
                <a
                  href={`${wpBase}/wp-admin/profile.php`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20 ask-press"
                >
                  Kelola Kata Sandi di WordPress
                </a>
              ) : null}
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#DB1B1A] px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#B51413] ask-press"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>Keluar dari Sesi Admin</span>
              </button>
            </div>
          </section>
        </aside>
      </form>
    </AdminLayout>
  );
}
