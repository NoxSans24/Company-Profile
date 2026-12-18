import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  adminCreateFaq,
  adminDeleteFaq,
  adminListFaqs,
} from "~/lib/admin-api";
import type { FaqItem } from "~/lib/wp-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";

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
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("Alur Transaksi");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadFaqs = async () => {
    setLoading(true);
    const res = await adminListFaqs();
    setItems(res.items);
    if (res.error) setNotice(res.error);
    setLoading(false);
  };

  useEffect(() => {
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
      return;
    }
    setItems((prev) => [...prev, res.data!]);
    setQuestion("");
    setAnswer("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Hapus pertanyaan FAQ ini?")) return;
    await adminDeleteFaq(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <AdminLayout eyebrow="Pusat Bantuan Publik" title="Kelola FAQ Website">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-lg border border-seafoam/60 bg-surface p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-lg font-medium text-petrol">
            Tambah Pertanyaan Baru
          </h2>

          <div>
            <label
              htmlFor="faq-cat"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Kategori
            </label>
            <select
              id="faq-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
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
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Pertanyaan *
            </label>
            <input
              id="faq-q"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Contoh: Bagaimana cara menjadwalkan survei lokasi?"
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
            />
          </div>

          <div>
            <label
              htmlFor="faq-a"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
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
              className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
            />
          </div>

          {notice ? (
            <p role="alert" className="text-xs text-crimson">
              {notice}
            </p>
          ) : null}

          <Button type="submit" variant="primary" disabled={saving} className="w-full">
            <Plus aria-hidden="true" className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan FAQ"}
          </Button>
        </form>

        <div className="rounded-lg border border-seafoam/60 bg-surface p-6 lg:col-span-7">
          <h2 className="font-serif text-lg font-medium text-petrol">
            Daftar FAQ Tersimpan di WordPress ({items.length})
          </h2>
          <p className="mt-1 text-xs text-petrol-muted">
            Jika daftar ini kosong, halaman publik /faq menampilkan FAQ standar
            bawaan.
          </p>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="text-sm text-petrol-muted">Memuat FAQ...</p>
            ) : items.length === 0 ? (
              <p className="rounded border border-dashed border-seafoam/60 bg-canvas p-5 text-xs text-petrol-muted">
                Belum ada FAQ tersimpan di CMS. Tambahkan pertanyaan pertama di
                formulir sebelah kiri.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded border border-seafoam/50 bg-canvas p-4"
                >
                  <div>
                    <span className="rounded bg-petrol px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                      {item.category || "Umum"}
                    </span>
                    <p className="mt-1.5 text-sm font-semibold text-petrol">
                      {item.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-petrol-muted">
                      {item.answer}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    aria-label={`Hapus FAQ ${item.question}`}
                    className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded text-crimson hover:bg-surface"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
