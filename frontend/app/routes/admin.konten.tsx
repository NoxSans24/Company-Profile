import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  adminGetContent,
  adminSaveContent,
  DEFAULT_SITE_CONTENT,
  type SiteContentData,
} from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Editor Konten Web | Admin Amanah Selaras Karya" }];
}

export default function AdminContentPage() {
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await adminGetContent();
      setContent(res.data);
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    const res = await adminSaveContent(content);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSavedMsg("Perubahan konten website berhasil disimpan.");
  };

  return (
    <AdminLayout
      eyebrow="Manajemen Konten Publik"
      title="Editor Konten Website Publik"
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl space-y-6 rounded-lg border border-seafoam/60 bg-surface p-6 sm:p-8"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Hero Section Beranda
          </p>
          <div className="mt-4 space-y-4">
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
          </div>
        </div>

        <div className="border-t border-seafoam/40 pt-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Tentang Kami & Visi
          </p>
          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="ec-about"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Ringkasan Profil Perusahaan
              </label>
              <textarea
                id="ec-about"
                rows={3}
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
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </AdminLayout>
  );
}
