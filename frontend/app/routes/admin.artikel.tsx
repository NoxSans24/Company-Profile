import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ExternalLink, Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  adminDeleteArticle,
  adminListArticles,
  adminSaveArticle,
  adminUploadMedia,
  getAdminToken,
} from "~/lib/admin-api";
import type { ArticleItem } from "~/lib/wp-api";
import { htmlToEditableText } from "~/lib/utils";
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
    if (!getAdminToken()) {
      setLoading(false);
      return;
    }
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
    setContent(htmlToEditableText(item.content));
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
    const escapeHtml = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    const htmlContent = content
      .split(/\n{2,}/)
      .map((para) => `<p>${escapeHtml(para.trim()).replace(/\n/g, "<br/>")}</p>`)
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
    const res = await adminDeleteArticle(pendingDelete.id);
    setDeleting(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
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
          className="space-y-4 rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#F0EAE7] pb-4">
            <div>
              <p className="font-editorial text-xl leading-none text-[#2B687B]">
                Editor Artikel
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                {editingId ? "Edit Artikel" : "Tulis Artikel Baru"}
              </h2>
            </div>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#526770] hover:bg-[#FFF7F5] hover:text-[#18292F]"
              >
                Batal Edit
              </button>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="art-title"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
            >
              Judul Artikel *
            </label>
            <input
              id="art-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Panduan Cek Legalitas SHM & AJB"
              className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] focus:border-[#2B687B]"
            />
          </div>

          <div>
            <label
              htmlFor="art-cat"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
            >
              Kategori
            </label>
            <select
              id="art-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] focus:border-[#2B687B]"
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
                className="block text-xs font-semibold text-[#18292F]"
              >
                URL Foto Sampul (Opsional)
              </label>
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-3 text-[11px] font-semibold text-[#1C4856] hover:bg-[#D5EBE8] ask-press">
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
              placeholder="https://..."
              className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-xs text-[#18292F] focus:border-[#2B687B]"
            />
          </div>

          <div>
            <label
              htmlFor="art-excerpt"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
            >
              Ringkasan Singkat
            </label>
            <textarea
              id="art-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1-2 kalimat yang tampil di kartu artikel"
              className="w-full rounded-[18px] border border-[#E6DDD9] bg-[#FFF7F5] px-4 py-3 text-sm text-[#18292F] focus:border-[#2B687B]"
            />
          </div>

          <div>
            <label
              htmlFor="art-content"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
              className="w-full rounded-[18px] border border-[#E6DDD9] bg-[#FFF7F5] px-4 py-3 text-sm text-[#18292F] focus:border-[#2B687B]"
            />
          </div>

          {notice ? (
            <p
              role="alert"
              className="rounded-2xl border border-[#F5C5C4] bg-[#FFF0EF] px-4 py-2.5 text-xs text-[#DB1B1A]"
            >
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

        <div className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="border-b border-[#F0EAE7] pb-4">
            <h2 className="font-display text-lg font-bold text-[#18292F]">
              Daftar Artikel Terbit di WordPress ({items.length})
            </h2>
            <p className="mt-1 text-xs text-[#526770]">
              Artikel yang diterbitkan di sini langsung tampil pada halaman
              publik /artikel.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="text-sm text-[#526770]">Memuat artikel...</p>
            ) : items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#DDD4CF] bg-[#FFF7F5] p-6 text-center text-xs text-[#526770]">
                Belum ada artikel di WordPress. Tulis artikel pertama Anda di
                sebelah kiri.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-[20px] border border-[#EAE2DE] bg-[#FFF7F5] p-4 transition-colors hover:border-[#8CC7C3] sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:gap-3.5">
                    {item.coverUrl ? (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-32 w-full shrink-0 rounded-xl object-cover sm:h-16 sm:w-22"
                      />
                    ) : (
                      <div className="h-24 w-full shrink-0 rounded-xl bg-[#E8F4F3] sm:h-16 sm:w-22" />
                    )}
                    <div className="min-w-0">
                      <span className="rounded-full bg-[#1C4856] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                        {item.category}
                      </span>
                      <p className="mt-1.5 font-display text-sm font-bold text-[#18292F]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#526770]">
                        {item.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-1 border-t border-[#EAE2DE] pt-2 sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit artikel ${item.title}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#2B687B] hover:bg-white ask-press"
                    >
                      <Pencil aria-hidden="true" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(item)}
                      aria-label={`Hapus artikel ${item.title}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#DB1B1A] hover:bg-white ask-press"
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
