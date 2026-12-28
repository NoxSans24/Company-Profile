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
  getAdminToken,
  getAdminUser,
  isPreviewSession,
  type SiteContentData,
} from "~/lib/admin-api";
import { getWpBaseUrl, type PropertyItem } from "~/lib/wp-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { SlidingTabs } from "~/components/sliding-tabs";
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

const INPUT_CLASS =
  "h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";
const TEXTAREA_CLASS =
  "w-full rounded-[18px] border border-[#E6DDD9] bg-[#FFF7F5] px-4 py-3 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";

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
  const [newTestiAvatar, setNewTestiAvatar] = useState("");
  const [newTestiRating, setNewTestiRating] = useState(5);
  const [newTestiPropImg, setNewTestiPropImg] = useState("");
  const [newTestiPropLabel, setNewTestiPropLabel] = useState("");
  const [newTestiPropTitle, setNewTestiPropTitle] = useState("");
  const [newTestiPropSlug, setNewTestiPropSlug] = useState("");

  useEffect(() => {
    if (!getAdminToken() || !getAdminUser()?.canManage) return;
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
          avatarUrl: newTestiAvatar.trim(),
          rating: newTestiRating,
          propertyImageUrl: newTestiPropImg.trim(),
          propertyLabel: newTestiPropLabel.trim(),
          propertyTitle: newTestiPropTitle.trim(),
          propertySlug: newTestiPropSlug.trim(),
        },
      ],
    }));
    setNewTestiName("");
    setNewTestiRole("");
    setNewTestiQuote("");
    setNewTestiAvatar("");
    setNewTestiRating(5);
    setNewTestiPropImg("");
    setNewTestiPropLabel("");
    setNewTestiPropTitle("");
    setNewTestiPropSlug("");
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
      {/* Top Sliding Tabs + Search */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="no-scrollbar overflow-x-auto pb-1">
          <SlidingTabs<SectionTab>
            ariaLabel="Bagian konten website"
            size="sm"
            value={activeTab}
            onChange={setActiveTab}
            options={TABS.map((t) => ({ id: t.key, label: t.label }))}
          />
        </div>

        <div className="relative w-full max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B687B]"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari bagian konten..."
            aria-label="Cari bagian konten"
            className="h-11 w-full rounded-full border border-[#E6DDD9] bg-white pl-10 pr-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]"
          />
        </div>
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
        id="site-content-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* LEFT COLUMN (7 cols) */}
        <div key={activeTab} className="space-y-6 lg:col-span-7 ask-page-enter">
          {activeTab === "hero" ? (
            <>
              <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
                <div className="mb-5 border-b border-[#F0EAE7] pb-4">
                  <p className="font-editorial text-xl leading-none text-[#2B687B]">
                    Halaman Depan
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                    Teks Utama Banner
                  </h2>
                  <p className="mt-1 text-xs text-[#526770]">
                    Tampil di bagian teratas halaman Beranda (/).
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="ec-eye"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                    >
                      Label / Eyebrow
                    </label>
                    <input
                      id="ec-eye"
                      value={content.heroEyebrow}
                      onChange={(e) =>
                        setContent({ ...content, heroEyebrow: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ec-head"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                    >
                      Judul Utama (Headline)
                    </label>
                    <input
                      id="ec-head"
                      value={content.heroHeadline}
                      onChange={(e) =>
                        setContent({ ...content, heroHeadline: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ec-sub"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ec-cta1"
                        className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ec-cta2"
                        className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
                <div className="mb-5 border-b border-[#F0EAE7] pb-4">
                  <h2 className="font-display text-lg font-bold text-[#18292F]">
                    Media & Sorotan Utama
                  </h2>
                  <p className="mt-1 text-xs text-[#526770]">
                    Atur latar foto Hero Beranda dan properti sorotan utama.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <img
                      src={content.heroImageUrl || "/images/ask-hero.jpg"}
                      alt="Pratinjau foto banner hero"
                      referrerPolicy="no-referrer"
                      className="h-24 w-36 shrink-0 rounded-2xl border border-[#EAE2DE] bg-[#E8F4F3] object-cover"
                    />
                    <div className="flex-1 space-y-2.5">
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-4 text-xs font-semibold text-[#1C4856] hover:bg-[#D5EBE8] ask-press">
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
                      <input
                        id="ec-hero-img"
                        value={content.heroImageUrl}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            heroImageUrl: e.target.value,
                          })
                        }
                        placeholder="/images/ask-hero.jpg atau https://..."
                        className="h-10 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-xs text-[#18292F]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ec-featured"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className={INPUT_CLASS}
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
              <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
                <div className="mb-5 border-b border-[#F0EAE7] pb-4">
                  <p className="font-editorial text-xl leading-none text-[#2B687B]">
                    Identitas Perusahaan
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                    Profil, Filosofi & Visi Perusahaan
                  </h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="ec-about"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ec-vision"
                      className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-4 border-t border-[#F0EAE7] pt-4 sm:flex-row sm:items-center">
                    <img
                      src={
                        content.aboutImageUrl || "/images/ask-house-cluster.jpg"
                      }
                      alt="Pratinjau foto Tentang Kami"
                      referrerPolicy="no-referrer"
                      className="h-24 w-28 shrink-0 rounded-2xl border border-[#EAE2DE] bg-[#E8F4F3] object-cover"
                    />
                    <div className="flex-1 space-y-2.5">
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-4 text-xs font-semibold text-[#1C4856] hover:bg-[#D5EBE8] ask-press">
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
                        className="h-10 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-xs text-[#18292F]"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
                <div className="mb-5 border-b border-[#F0EAE7] pb-4">
                  <h2 className="font-display text-lg font-bold text-[#18292F]">
                    Testimoni Klien Terverifikasi ({content.testimonials.length})
                  </h2>
                  <p className="mt-1 text-xs text-[#526770]">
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
                      aria-label="Nama klien testimoni"
                      className={INPUT_CLASS}
                    />
                    <input
                      value={newTestiRole}
                      onChange={(e) => setNewTestiRole(e.target.value)}
                      placeholder="Peran / Kota (mis. Pembeli Rumah, BSD)"
                      aria-label="Peran dan kota klien"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      value={newTestiAvatar}
                      onChange={(e) => setNewTestiAvatar(e.target.value)}
                      placeholder="URL foto profil klien (opsional)"
                      aria-label="URL foto profil klien"
                      className={INPUT_CLASS}
                    />
                    <select
                      value={newTestiRating}
                      onChange={(e) =>
                        setNewTestiRating(Number(e.target.value))
                      }
                      aria-label="Rating testimoni"
                      className={INPUT_CLASS}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          Rating {n} bintang
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      value={newTestiPropLabel}
                      onChange={(e) => setNewTestiPropLabel(e.target.value)}
                      placeholder="Label transaksi (mis. Unit Dibeli, opsional)"
                      aria-label="Label properti testimoni"
                      className={INPUT_CLASS}
                    />
                    <input
                      value={newTestiPropTitle}
                      onChange={(e) => setNewTestiPropTitle(e.target.value)}
                      placeholder="Judul properti terkait (opsional)"
                      aria-label="Judul properti testimoni"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      value={newTestiPropImg}
                      onChange={(e) => setNewTestiPropImg(e.target.value)}
                      placeholder="URL foto latar properti (opsional)"
                      aria-label="URL foto properti testimoni"
                      className={INPUT_CLASS}
                    />
                    <input
                      value={newTestiPropSlug}
                      onChange={(e) => setNewTestiPropSlug(e.target.value)}
                      placeholder="Slug properti untuk tautan (opsional)"
                      aria-label="Slug properti testimoni"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={newTestiQuote}
                    onChange={(e) => setNewTestiQuote(e.target.value)}
                    placeholder="Kutipan testimoni klien..."
                    aria-label="Kutipan testimoni klien"
                    className={TEXTAREA_CLASS}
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
                  <div className="mt-5 space-y-3 border-t border-[#F0EAE7] pt-4">
                    {content.testimonials.map((t, idx) => (
                      <div
                        key={`${t.name}-${idx}`}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE2DE] bg-[#FFF7F5] p-4"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#18292F]">
                            {t.name} {t.role ? `· ${t.role}` : ""} ·{" "}
                            {t.rating ?? 5}★
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#526770]">
                            &ldquo;{t.quote}&rdquo;
                          </p>
                          {t.propertyLabel || t.propertyTitle ? (
                            <p className="mt-1 text-[11px] font-medium text-[#2B687B]">
                              {[t.propertyLabel, t.propertyTitle]
                                .filter(Boolean)
                                .join(" · ")}
                              {t.propertySlug ? ` (/${t.propertySlug})` : ""}
                            </p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveTestimonial(idx)}
                          aria-label={`Hapus testimoni ${t.name}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#DB1B1A] hover:bg-white ask-press"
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
            <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
              <div className="mb-5 border-b border-[#F0EAE7] pb-4">
                <p className="font-editorial text-xl leading-none text-[#2B687B]">
                  Pusat Edukasi
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                  Pengelolaan FAQ & Artikel Edukasi
                </h2>
                <p className="mt-1 text-xs text-[#526770]">
                  Kelola pertanyaan umum dan artikel panduan yang tampil di
                  halaman publik.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] border border-[#EAE2DE] bg-[#FFF7F5] p-5">
                  <p className="font-editorial text-xl text-[#2B687B]">
                    Pertanyaan Umum
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                    Manajemen FAQ
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#526770]">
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

                <div className="rounded-[22px] border border-[#EAE2DE] bg-[#FFF7F5] p-5">
                  <p className="font-editorial text-xl text-[#DB1B1A]">
                    Blog & Panduan
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                    Artikel WordPress
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#526770]">
                    Kelola artikel edukasi langsung dari menu Kelola Artikel
                    atau WordPress Posts.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button asChild variant="secondary" size="sm">
                      <Link to="/admin/artikel">Kelola Artikel</Link>
                    </Button>
                    {wpBase ? (
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={`${wpBase}/wp-admin/edit.php`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          WP Posts
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "footer" ? (
            <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
              <div className="mb-5 border-b border-[#F0EAE7] pb-4">
                <p className="font-editorial text-xl leading-none text-[#2B687B]">
                  Penutup Halaman
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                  Footer & Informasi Legal
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="ec-footer-desc"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-copyright"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Teks Hak Cipta (Copyright)
                  </label>
                  <input
                    id="ec-copyright"
                    value={content.copyrightText}
                    onChange={(e) =>
                      setContent({ ...content, copyrightText: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="rounded-2xl border border-[#CFE4E2] bg-[#E8F4F3] p-4 text-xs text-[#1C4856]">
                  Untuk mengubah nomor WhatsApp resmi, email, alamat kantor, jam
                  operasional, dan pemberitahuan privasi formulir, buka{" "}
                  <Link
                    to="/admin/pengaturan"
                    className="font-bold underline"
                  >
                    Pengaturan Kontak & Identitas
                  </Link>
                  .
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {/* RIGHT COLUMN (5 cols, sticky) */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[#F0EAE7] pb-4">
              <h2 className="font-display text-lg font-bold text-[#18292F]">
                Status Publikasi
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4F3] px-3 py-1 text-[11px] font-semibold text-[#1C4856]">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    preview ? "bg-amber-500" : "bg-[#2B687B]"
                  }`}
                />
                {preview ? "Mode Pratinjau" : "Tersinkron"}
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#526770]">
              {lastSavedAt
                ? `Terakhir disimpan pada pukul ${lastSavedAt}. Perubahan langsung aktif di website publik.`
                : "Klik Simpan Perubahan untuk memublikasikan konten ke seluruh halaman website."}
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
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

          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs">
            <div className="mb-4 border-b border-[#F0EAE7] pb-3">
              <h2 className="font-display text-lg font-bold text-[#18292F]">
                Pratinjau Ringkas Banner
              </h2>
              <p className="mt-0.5 text-xs text-[#526770]">
                Simulasi langsung perubahan teks & foto Hero Beranda.
              </p>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-[#EAE2DE] bg-[#FFF7F5] text-center">
              <div className="px-4 pb-3 pt-4">
                <p className="font-editorial text-lg text-[#2B687B]">
                  Amanah Selaras Karya
                </p>
                <p className="mt-0.5 line-clamp-2 font-display text-sm font-bold leading-snug text-[#18292F]">
                  {content.heroHeadline || "Judul Utama Hero"}
                </p>
              </div>
              <div className="relative h-32 w-full overflow-hidden">
                <img
                  src={content.heroImageUrl || "/images/ask-hero.jpg"}
                  alt="Pratinjau banner"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[#18292F] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                  {content.heroCtaPrimary || "Cari Properti"}
                </span>
              </div>
            </div>

            <Link
              to="/"
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[#2B687B] hover:text-[#DB1B1A]"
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
