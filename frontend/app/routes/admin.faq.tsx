import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  adminCreateFaq,
  adminDeleteFaq,
  adminListFaqs,
  getAdminToken,
} from "~/lib/admin-api";
import type { FaqItem } from "~/lib/wp-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Kelola FAQ | Admin Amanah Selaras Karya" }];
}

const FAQ_CATEGORIES = [
  "Alur Transaksi",
  "Legalitas & KPR",
  "Survei Lokasi",
  "Titip Jual",
  "Umum",
];

export default function AdminFaqPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("Alur Transaksi");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<FaqItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFaqs = async () => {
    setLoading(true);
    const res = await adminListFaqs();
    setItems(res.items);
    if (res.error) setNotice(res.error);
    setLoading(false);
  };

  useEffect(() => {
    if (!getAdminToken()) {
      setLoading(false);
      return;
    }
    void loadFaqs();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSaving(true);
    setNotice(null);
    const res = await adminCreateFaq({
      question: question.trim(),
      answer: answer.trim(),
      category,
    });
    setSaving(false);
    if (res.error || !res.data) {
      setNotice(res.error || "Gagal menambah FAQ.");
      toast(res.error || "Gagal menambah FAQ.", "error");
      return;
    }
    setItems((prev) => [...prev, res.data!]);
    toast("FAQ baru berhasil disimpan.", "success");
    setQuestion("");
    setAnswer("");
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await adminDeleteFaq(pendingDelete.id);
    setDeleting(false);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== pendingDelete.id));
    toast("FAQ telah dihapus.", "success");
    setPendingDelete(null);
  };

  return (
    <AdminLayout eyebrow="Pusat Bantuan Publik" title="Kelola FAQ Website">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="border-b border-[#F0EAE7] pb-4">
            <p className="font-editorial text-xl leading-none text-[#2B687B]">
              Tambah Baru
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
              Pertanyaan Umum (FAQ)
            </h2>
          </div>

          <div>
            <label
              htmlFor="faq-cat"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
            >
              Kategori
            </label>
            <select
              id="faq-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] focus:border-[#2B687B]"
            >
              {FAQ_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="faq-q"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
            >
              Pertanyaan *
            </label>
            <input
              id="faq-q"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Contoh: Bagaimana cara menjadwalkan survei lokasi?"
              className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] focus:border-[#2B687B]"
            />
          </div>

          <div>
            <label
              htmlFor="faq-a"
              className="mb-1.5 block text-xs font-semibold text-[#18292F]"
            >
              Jawaban *
            </label>
            <textarea
              id="faq-a"
              required
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Tulis jawaban yang jujur, ringkas, dan jelas."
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
            {saving ? "Menyimpan..." : "Simpan FAQ"}
          </Button>
        </form>

        <div className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="border-b border-[#F0EAE7] pb-4">
            <h2 className="font-display text-lg font-bold text-[#18292F]">
              Daftar FAQ Tersimpan di WordPress ({items.length})
            </h2>
            <p className="mt-1 text-xs text-[#526770]">
              Jika daftar ini kosong, halaman publik /kontak#faq menampilkan FAQ
              standar bawaan.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="text-sm text-[#526770]">Memuat FAQ...</p>
            ) : items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#DDD4CF] bg-[#FFF7F5] p-6 text-center text-xs text-[#526770]">
                Belum ada FAQ tersimpan di CMS. Tambahkan pertanyaan pertama di
                formulir sebelah kiri.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-[20px] border border-[#EAE2DE] bg-[#FFF7F5] p-4 transition-colors hover:border-[#8CC7C3]"
                >
                  <div>
                    <span className="rounded-full bg-[#E8F4F3] px-3 py-0.5 text-[10px] font-semibold uppercase text-[#1C4856]">
                      {item.category || "Umum"}
                    </span>
                    <p className="mt-2 font-display text-sm font-bold text-[#18292F]">
                      {item.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#526770]">
                      {item.answer}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(item)}
                    aria-label={`Hapus FAQ ${item.question}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#DB1B1A] hover:bg-white ask-press"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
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
        title="Hapus FAQ?"
        description={`Pertanyaan "${pendingDelete?.question || ""}" akan dihapus dari halaman FAQ & Kontak.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  );
}
