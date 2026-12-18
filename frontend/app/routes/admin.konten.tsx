import { useEffect, useState } from "react";
import { Link, useRevalidator } from "react-router";
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import {
  adminGetContent,
  adminListProperties,
  adminSaveContent,
  adminUploadMedia,
  DEFAULT_SITE_CONTENT,
  isPreviewSession,
  type SiteContentData,
} from "~/lib/admin-api";
import { getWpBaseUrl, type PropertyItem } from "~/lib/wp-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Editor Konten Web | Admin Amanah Selaras Karya" }];
}

type SectionTab = "hero" | "tentang" | "faq_artikel" | "footer";

const TABS: { key: SectionTab; label: string; keywords: string }[] = [
  {
    key: "hero",
    label: "Hero & Statistik",
    keywords: "hero banner headline cta foto sorotan utama",
  },
  {
    key: "tentang",
    label: "Tentang & Testimoni",
    keywords: "tentang kami profil visi filosofi testimoni klien",
  },
  {
    key: "faq_artikel",
    label: "FAQ & Artikel",
    keywords: "faq pertanyaan umum artikel blog edukasi",
  },
  {
    key: "footer",
    label: "Footer & Legal",
    keywords: "footer hak cipta copyright privasi legal",
  },
];

export default function AdminContentPage() {
  const revalidator = useRevalidator();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");
  const [searchQuery, setSearchQuery] = useState("");
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingAbout, setUploadingAbout] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newTestiName, setNewTestiName] = useState("");
  const [newTestiRole, setNewTestiRole] = useState("");
  const [newTestiQuote, setNewTestiQuote] = useState("");

  useEffect(() => {
    void (async () => {
      const [contentRes, propRes] = await Promise.all([
        adminGetContent(),
        adminListProperties(),
      ]);
      setContent(contentRes.data);
      if (contentRes.error) setError(contentRes.error);
      setProperties(propRes.items);
    })();
  }, []);

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    const lower = q.trim().toLowerCase();
    if (!lower) return;
    const match = TABS.find(
      (t) =>
        t.label.toLowerCase().includes(lower) ||
        t.keywords.toLowerCase().includes(lower)
    );
    if (match) setActiveTab(match.key);
  };

  const handleUploadBanner = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "heroImageUrl" | "aboutImageUrl"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (target === "heroImageUrl") setUploadingHero(true);
    else setUploadingAbout(true);
    setError(null);
    const res = await adminUploadMedia(file);
    if (target === "heroImageUrl") setUploadingHero(false);
    else setUploadingAbout(false);

    if (res.error || !res.data?.url) {
      setError(res.error || "Gagal mengunggah foto.");
      return;
    }
    setContent((prev) => ({ ...prev, [target]: res.data!.url }));
  };

  const handleAddTestimonial = () => {
    if (!newTestiName.trim() || !newTestiQuote.trim()) return;
    setContent((prev) => ({
      ...prev,
      testimonials: [
        ...prev.testimonials,
        {
          name: newTestiName.trim(),
          role: newTestiRole.trim(),
          quote: newTestiQuote.trim(),
        },
      ],
    }));
    setNewTestiName("");
    setNewTestiRole("");
    setNewTestiQuote("");
  };

  const handleRemoveTestimonial = (idx: number) => {
    setContent((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    const res = await adminSaveContent(content);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      toast(res.error, "error");
      return;
    }
    setSavedMsg("Perubahan konten website berhasil disimpan.");
    toast("Konten website berhasil disimpan & disinkronkan.", "success");
    revalidator.revalidate();
    setLastSavedAt(
      new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const wpBase = getWpBaseUrl();
  const preview = isPreviewSession();

  return (
    <AdminLayout
      eyebrow="Manajemen Konten Publik"
      title="Editor Konten Website Publik"
      actions={
        <Button
          type="submit"
          form="site-content-form"
          variant="primary"
          size="sm"
          disabled={saving}
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      }
    >
      {/* Top Search & Horizontal Section Tabs (matching FigCraft Frame 08) */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Bagian konten website"
          className="flex flex-wrap gap-2"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`min-h-11 rounded-md px-4 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-petrol text-white"
                    : "border border-seafoam/60 bg-surface text-petrol hover:bg-seafoam-soft"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-petrol-muted"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari bagian konten..."
            aria-label="Cari bagian konten"
            className="min-h-11 w-full rounded border border-seafoam/60 bg-surface pl-9 pr-3 text-sm text-petrol"
          />
        </div>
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

      {/* 2-Column Layout (62% / 38% matching FigCraft Frame 08) */}
      <form
        id="site-content-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* LEFT COLUMN (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {activeTab === "hero" ? (
            <>
              {/* Card 1: Teks Utama Banner */}
              <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
                <div className="mb-5 border-b border-seafoam/40 pb-4">
                  <h2 className="font-serif text-lg font-medium text-petrol">
                    Teks Utama Banner
                  </h2>
                  <p className="mt-1 text-xs text-petrol-muted">
                    Tampil di bagian teratas halaman Beranda (`/`).
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="ec-eye"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Label / Eyebrow
                    </label>
                    <input
                      id="ec-eye"
                      value={content.heroEyebrow}
                      onChange={(e) =>
                        setContent({ ...content, heroEyebrow: e.target.value })
                      }
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ec-head"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Judul Utama (Headline)
                    </label>
                    <input
                      id="ec-head"
                      value={content.heroHeadline}
                      onChange={(e) =>
                        setContent({ ...content, heroHeadline: e.target.value })
                      }
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ec-sub"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Subjudul / Deskripsi Hero
                    </label>
                    <textarea
                      id="ec-sub"
                      rows={3}
                      value={content.heroSubtitle}
                      onChange={(e) =>
                        setContent({ ...content, heroSubtitle: e.target.value })
                      }
                      className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ec-cta1"
                        className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                      >
                        Label Tombol CTA Utama
                      </label>
                      <input
                        id="ec-cta1"
                        value={content.heroCtaPrimary}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            heroCtaPrimary: e.target.value,
                          })
                        }
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ec-cta2"
                        className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                      >
                        Label Tombol CTA Sekunder
                      </label>
                      <input
                        id="ec-cta2"
                        value={content.heroCtaSecondary}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            heroCtaSecondary: e.target.value,
                          })
                        }
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Card 2: Media & Sorotan Utama */}
              <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
                <div className="mb-5 border-b border-seafoam/40 pb-4">
                  <h2 className="font-serif text-lg font-medium text-petrol">
                    Media & Sorotan Utama
                  </h2>
                  <p className="mt-1 text-xs text-petrol-muted">
                    Atur latar foto Hero Beranda dan properti sorotan utama.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <img
                      src={content.heroImageUrl || "/images/hero-villa.jpg"}
                      alt="Pratinjau foto banner hero"
                      referrerPolicy="no-referrer"
                      className="h-24 w-36 shrink-0 rounded-md border border-seafoam/60 bg-seafoam-soft object-cover"
                    />
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded border border-seafoam/70 bg-seafoam-soft px-3 text-xs font-semibold text-petrol hover:bg-seafoam/40">
                          <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>
                            {uploadingHero
                              ? "Mengunggah..."
                              : "Ganti Foto Banner"}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={uploadingHero}
                            onChange={(e) =>
                              void handleUploadBanner(e, "heroImageUrl")
                            }
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <input
                        id="ec-hero-img"
                        value={content.heroImageUrl}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            heroImageUrl: e.target.value,
                          })
                        }
                        placeholder="/images/hero-villa.jpg atau https://..."
                        className="min-h-10 w-full rounded border border-seafoam/60 bg-canvas px-3 text-xs text-petrol"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ec-featured"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Properti Sorotan Utama
                    </label>
                    <select
                      id="ec-featured"
                      value={content.featuredPropertyId}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          featuredPropertyId: e.target.value,
                        })
                      }
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    >
                      <option value="">
                        Otomatis (tampilkan properti dengan toggle Sorotan aktif)
                      </option>
                      {properties.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                          {p.title} ({p.lokasi || "Lokasi belum diisi"})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>
            </>
          ) : null}

          {activeTab === "tentang" ? (
            <>
              {/* Card 1: Profil, Filosofi & Visi */}
              <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
                <div className="mb-5 border-b border-seafoam/40 pb-4">
                  <h2 className="font-serif text-lg font-medium text-petrol">
                    Profil, Filosofi & Visi Perusahaan
                  </h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="ec-about"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Ringkasan Profil Perusahaan
                    </label>
                    <textarea
                      id="ec-about"
                      rows={4}
                      value={content.aboutIntro}
                      onChange={(e) =>
                        setContent({ ...content, aboutIntro: e.target.value })
                      }
                      className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ec-vision"
                      className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                    >
                      Visi Perusahaan
                    </label>
                    <textarea
                      id="ec-vision"
                      rows={2}
                      value={content.vision}
                      onChange={(e) =>
                        setContent({ ...content, vision: e.target.value })
                      }
                      className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                    />
                  </div>

                  <div className="flex flex-col gap-4 border-t border-seafoam/30 pt-4 sm:flex-row sm:items-center">
                    <img
                      src={content.aboutImageUrl || "/images/about-interior.jpg"}
                      alt="Pratinjau foto Tentang Kami"
                      referrerPolicy="no-referrer"
                      className="h-24 w-28 shrink-0 rounded-md border border-seafoam/60 bg-seafoam-soft object-cover"
                    />
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded border border-seafoam/70 bg-seafoam-soft px-3 text-xs font-semibold text-petrol hover:bg-seafoam/40">
                        <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>
                          {uploadingAbout
                            ? "Mengunggah..."
                            : "Ganti Foto Tentang Kami"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingAbout}
                          onChange={(e) =>
                            void handleUploadBanner(e, "aboutImageUrl")
                          }
                          className="sr-only"
                        />
                      </label>
                      <input
                        id="ec-about-img"
                        value={content.aboutImageUrl}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            aboutImageUrl: e.target.value,
                          })
                        }
                        className="min-h-10 w-full rounded border border-seafoam/60 bg-canvas px-3 text-xs text-petrol"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Card 2: Testimoni Klien Terverifikasi */}
              <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
                <div className="mb-5 border-b border-seafoam/40 pb-4">
                  <h2 className="font-serif text-lg font-medium text-petrol">
                    Testimoni Klien Terverifikasi ({content.testimonials.length})
                  </h2>
                  <p className="mt-1 text-xs text-petrol-muted">
                    Tambahkan hanya ulasan dari klien nyata yang sudah
                    memberikan izin publikasi.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      value={newTestiName}
                      onChange={(e) => setNewTestiName(e.target.value)}
                      placeholder="Nama klien"
                      className="min-h-11 rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    />
                    <input
                      value={newTestiRole}
                      onChange={(e) => setNewTestiRole(e.target.value)}
                      placeholder="Peran / Kota (mis. Pembeli Rumah, BSD)"
                      className="min-h-11 rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={newTestiQuote}
                    onChange={(e) => setNewTestiQuote(e.target.value)}
                    placeholder="Kutipan testimoni klien..."
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddTestimonial}
                  >
                    <Plus aria-hidden="true" className="h-4 w-4" />
                    Tambah Testimoni
                  </Button>
                </div>

                {content.testimonials.length > 0 ? (
                  <div className="mt-5 space-y-3 border-t border-seafoam/30 pt-4">
                    {content.testimonials.map((t, idx) => (
                      <div
                        key={`${t.name}-${idx}`}
                        className="flex items-start justify-between gap-3 rounded border border-seafoam/50 bg-canvas p-3.5"
                      >
                        <div>
                          <p className="text-xs font-semibold text-petrol">
                            {t.name} {t.role ? `• ${t.role}` : ""}
                          </p>
                          <p className="mt-1 text-xs text-petrol-muted">
                            &ldquo;{t.quote}&rdquo;
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveTestimonial(idx)}
                          aria-label={`Hapus testimoni ${t.name}`}
                          className="inline-flex min-h-9 min-w-9 items-center justify-center rounded text-crimson hover:bg-surface"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            </>
          ) : null}

          {activeTab === "faq_artikel" ? (
            <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
              <div className="mb-5 border-b border-seafoam/40 pb-4">
                <h2 className="font-serif text-lg font-medium text-petrol">
                  Pengelolaan FAQ & Artikel Edukasi
                </h2>
                <p className="mt-1 text-xs text-petrol-muted">
                  Kelola daftar pertanyaan umum dan artikel panduan yang tampil
                  di halaman `/faq` dan `/artikel`.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-seafoam/50 bg-canvas p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-crimson">
                    Pertanyaan Umum
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-medium text-petrol">
                    Manajemen FAQ
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-petrol-muted">
                    Tambah, kategorikan, atau hapus pertanyaan seputar alur
                    transaksi, legalitas, survei, dan KPR langsung dari
                    dashboard admin.
                  </p>
                  <div className="mt-4">
                    <Button asChild variant="secondary" size="sm">
                      <Link to="/admin/faq">Buka Kelola FAQ</Link>
                    </Button>
                  </div>
                </div>

                <div className="rounded-lg border border-seafoam/50 bg-canvas p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-crimson">
                    Blog & Panduan
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-medium text-petrol">
                    Artikel WordPress
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-petrol-muted">
                    Artikel yang dipublikasikan melalui menu Posts di WordPress
                    otomatis tampil di halaman `/artikel` lengkap dengan
                    kategori dan gambar sampul.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {wpBase ? (
                      <Button asChild variant="secondary" size="sm">
                        <a
                          href={`${wpBase}/wp-admin/edit.php`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buka WP Posts
                        </a>
                      </Button>
                    ) : null}
                    <Button asChild variant="outline" size="sm">
                      <Link to="/artikel">Lihat Halaman Artikel</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "footer" ? (
            <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
              <div className="mb-5 border-b border-seafoam/40 pb-4">
                <h2 className="font-serif text-lg font-medium text-petrol">
                  Footer & Informasi Legal
                </h2>
                <p className="mt-1 text-xs text-petrol-muted">
                  Teks ringkasan di footer seluruh halaman publik.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="ec-footer-desc"
                    className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                  >
                    Deskripsi Singkat Footer
                  </label>
                  <textarea
                    id="ec-footer-desc"
                    rows={3}
                    value={content.footerDescription}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        footerDescription: e.target.value,
                      })
                    }
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-copyright"
                    className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                  >
                    Teks Hak Cipta (Copyright)
                  </label>
                  <input
                    id="ec-copyright"
                    value={content.copyrightText}
                    onChange={(e) =>
                      setContent({ ...content, copyrightText: e.target.value })
                    }
                    className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                  />
                </div>

                <div className="rounded border border-seafoam/50 bg-canvas p-4 text-xs text-petrol-muted">
                  Untuk mengubah nomor WhatsApp resmi, email, alamat kantor, jam
                  operasional, dan pemberitahuan privasi formulir, buka{" "}
                  <Link
                    to="/admin/pengaturan"
                    className="font-semibold text-petrol underline"
                  >
                    Pengaturan Kontak & Identitas
                  </Link>
                  .
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {/* RIGHT COLUMN (5 cols, sticky — matching FigCraft Frame 08) */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:col-span-5">
          {/* Card 1: Status Publikasi */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="flex items-center justify-between gap-2 border-b border-seafoam/40 pb-4">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Status Publikasi
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-seafoam-soft px-2.5 py-1 text-[11px] font-semibold text-petrol">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-600"
                />
                {preview ? "Mode Pratinjau" : "Tersinkron"}
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-petrol-muted">
              {lastSavedAt
                ? `Terakhir disimpan pada pukul ${lastSavedAt}. Perubahan langsung aktif di website publik.`
                : "Klik Simpan Perubahan untuk memublikasikan konten ke seluruh halaman website."}
            </p>

            <div className="mt-5 flex flex-col gap-2">
              <Button
                type="submit"
                variant="primary"
                disabled={saving}
                className="w-full"
              >
                <Save aria-hidden="true" className="h-4 w-4" />
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setContent(DEFAULT_SITE_CONTENT)}
                className="w-full"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                Reset ke Teks Default
              </Button>
            </div>
          </section>

          {/* Card 2: Pratinjau Ringkas Banner (Compact Split Hero Preview) */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="mb-4 border-b border-seafoam/40 pb-3">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Pratinjau Ringkas Banner
              </h2>
              <p className="mt-0.5 text-xs text-petrol-muted">
                Simulasi langsung perubahan teks & foto Hero Beranda.
              </p>
            </div>

            <div className="grid grid-cols-12 overflow-hidden rounded-lg border border-seafoam/50">
              <div className="col-span-7 flex flex-col justify-center bg-petrol p-4 text-canvas">
                <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-seafoam-light">
                  {content.heroEyebrow || "Amanah Selaras Karya"}
                </p>
                <p className="mt-1.5 line-clamp-3 font-serif text-sm font-medium leading-snug text-white">
                  {content.heroHeadline || "Judul Utama Hero"}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded bg-crimson px-2 py-1 text-[10px] font-semibold text-white">
                    {content.heroCtaPrimary || "Cari Properti"}
                  </span>
                </div>
              </div>
              <div className="col-span-5 bg-seafoam-soft">
                <img
                  src={content.heroImageUrl || "/images/hero-villa.jpg"}
                  alt="Pratinjau banner"
                  referrerPolicy="no-referrer"
                  className="h-full min-h-36 w-full object-cover"
                />
              </div>
            </div>

            <Link
              to="/"
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-petrol hover:underline"
            >
              <span>Buka Halaman Publik</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </section>
        </aside>
      </form>
    </AdminLayout>
  );
}
