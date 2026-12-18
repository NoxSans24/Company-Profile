import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  adminDeleteArticle,
  adminListArticles,
  adminSaveArticle,
  adminUploadMedia,
} from "~/lib/admin-api";
import type { ArticleItem } from "~/lib/wp-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Kelola Artikel | Admin Amanah Selaras Karya" }];
}

const ARTICLE_CATEGORIES = [
  "Tips Membeli",
  "Panduan KPR",
  "Legalitas",
  "Wawasan Area",
  "Panduan Properti",
];

export default function AdminArtikelPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Tips Membeli");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ArticleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadArticles = async () => {
    setLoading(true);
    const res = await adminListArticles();
    setItems(res.items);
    if (res.error) setNotice(res.error);
    setLoading(false);
  };

  useEffect(() => {
    void loadArticles();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Tips Membeli");
    setExcerpt("");
    setContent("");
    setCoverUrl("");
  };

  const handleEdit = (item: ArticleItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category || "Tips Membeli");
    setExcerpt(item.excerpt);
    setContent(item.content.replace(/<[^>]+>/g, "").trim());
    setCoverUrl(item.coverUrl || "");
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setNotice(null);
    const res = await adminUploadMedia(file);
    setUploading(false);
    if (res.error || !res.data?.url) {
      setNotice(res.error || "Gagal mengunggah foto sampul.");
      return;
    }
    setCoverUrl(res.data.url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    setNotice(null);
    const htmlContent = content
      .split(/\n{2,}/)
      .map((para) => `<p>${para.trim().replace(/\n/g, "<br/>")}</p>`)
      .join("");
    const res = await adminSaveArticle(editingId, {
      title: title.trim(),
      category,
      excerpt: excerpt.trim(),
      content: htmlContent,
      coverUrl: coverUrl.trim(),
    });
    setSaving(false);
    if (res.error || !res.data) {
      setNotice(res.error || "Gagal menyimpan artikel.");
      toast(res.error || "Gagal menyimpan artikel.", "error");
      return;
    }
    if (editingId) {
      setItems((prev) =>
        prev.map((a) => (a.id === editingId ? res.data! : a))
      );
      toast("Perubahan artikel berhasil disimpan.", "success");
    } else {
      setItems((prev) => [res.data!, ...prev]);
      toast("Artikel baru berhasil dipublikasikan.", "success");
    }
    resetForm();
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    await adminDeleteArticle(pendingDelete.id);
    setDeleting(false);
    setItems((prev) => prev.filter((a) => a.id !== pendingDelete.id));
    if (editingId === pendingDelete.id) resetForm();
    toast(`Artikel "${pendingDelete.title}" telah dihapus.`, "success");
    setPendingDelete(null);
  };

  return (
    <AdminLayout
      eyebrow="Blog & Edukasi Properti"
      title="Kelola Artikel Website"
      actions={
        <Button asChild variant="outline" size="sm">
          <Link to="/artikel">
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
            Lihat Halaman Artikel
          </Link>
        </Button>
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-seafoam/60 bg-surface p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-medium text-petrol">
              {editingId ? "Edit Artikel" : "Tulis Artikel Baru"}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-petrol-muted hover:text-petrol"
              >
                Batal Edit
              </button>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="art-title"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Judul Artikel *
            </label>
            <input
              id="art-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Panduan Cek Legalitas SHM & AJB"
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
            />
          </div>

          <div>
            <label
              htmlFor="art-cat"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Kategori
            </label>
            <select
              id="art-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
            >
              {ARTICLE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="art-cover"
                className="block text-xs font-semibold text-petrol-muted"
              >
                URL Foto Sampul (Opsional)
              </label>
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded border border-seafoam/70 bg-seafoam-soft px-2.5 text-[11px] font-semibold text-petrol hover:bg-seafoam/40">
                <Upload aria-hidden="true" className="h-3 w-3" />
                <span>{uploading ? "Mengunggah..." : "Unggah"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(e) => void handleUploadCover(e)}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              id="art-cover"
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://i.pinimg.com/..."
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-xs text-petrol"
            />
          </div>

          <div>
            <label
              htmlFor="art-excerpt"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Ringkasan Singkat
            </label>
            <textarea
              id="art-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1-2 kalimat yang tampil di kartu artikel"
              className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
            />
          </div>

          <div>
            <label
              htmlFor="art-content"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Isi Artikel *
            </label>
            <textarea
              id="art-content"
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis isi artikel edukasi properti (pisahkan paragraf dengan baris kosong)."
              className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
            />
          </div>

          {notice ? (
            <p role="alert" className="text-xs text-crimson">
              {notice}
            </p>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            disabled={saving}
            className="w-full"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            {saving
              ? "Menyimpan..."
              : editingId
                ? "Simpan Perubahan Artikel"
                : "Publikasikan Artikel"}
          </Button>
        </form>

        <div className="rounded-lg border border-seafoam/60 bg-surface p-6 lg:col-span-7">
          <h2 className="font-serif text-lg font-medium text-petrol">
            Daftar Artikel Terbit di WordPress ({items.length})
          </h2>
          <p className="mt-1 text-xs text-petrol-muted">
            Artikel yang diterbitkan di sini langsung muncul pada halaman publik
            `/artikel`.
          </p>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="text-sm text-petrol-muted">Memuat artikel...</p>
            ) : items.length === 0 ? (
              <p className="rounded border border-dashed border-seafoam/60 bg-canvas p-5 text-xs text-petrol-muted">
                Belum ada artikel di WordPress. Tulis artikel pertama Anda di
                sebelah kiri.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded border border-seafoam/50 bg-canvas p-4"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {item.coverUrl ? (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-14 w-20 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <div className="h-14 w-20 shrink-0 rounded bg-seafoam-soft" />
                    )}
                    <div className="min-w-0">
                      <span className="rounded bg-petrol px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                        {item.category}
                      </span>
                      <p className="mt-1 text-sm font-semibold text-petrol">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-petrol-muted">
                        {item.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit artikel ${item.title}`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded text-petrol hover:bg-surface"
                    >
                      <Pencil aria-hidden="true" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(item)}
                      aria-label={`Hapus artikel ${item.title}`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded text-crimson hover:bg-surface"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Hapus Artikel?"
        description={`Artikel "${pendingDelete?.title || ""}" akan dipindahkan ke tempat sampah WordPress.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
