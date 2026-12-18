import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  FileText,
  ImagePlus,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  adminDeleteProperty,
  adminGetProperty,
  adminSaveProperty,
  adminUploadMedia,
} from "~/lib/admin-api";
import { formatRupiah } from "~/lib/utils";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { useToast } from "~/components/ui/toast";

export function meta() {
  return [{ title: "Editor Properti | Admin Amanah Selaras Karya" }];
}

const PRESET_FACILITIES = [
  "Keamanan 24 Jam",
  "One Gate System",
  "Carport / Garasi",
  "Taman & Area Hijau",
  "Listrik 2200+ VA",
  "Air PDAM / Jetpump",
  "Akses Jalan 2 Mobil",
  "Internet Fiber Ready",
];

export default function AdminEditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isNew = !id || id === "baru";
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [tujuan, setTujuan] = useState<"jual" | "sewa">("jual");
  const [status, setStatus] = useState<
    "tersedia" | "siap_huni" | "terjual" | "tersewa"
  >("tersedia");
  const [tipe, setTipe] = useState("rumah_primary");
  const [harga, setHarga] = useState("");
  const [luasBangunan, setLuasBangunan] = useState("");
  const [luasTanah, setLuasTanah] = useState("");
  const [kamarTidur, setKamarTidur] = useState("");
  const [kamarMandi, setKamarMandi] = useState("");
  const [garasi, setGarasi] = useState("");
  const [legalitas, setLegalitas] = useState("");
  const [kondisi, setKondisi] = useState("");
  const [fasilitas, setFasilitas] = useState<string[]>([]);
  const [customFacility, setCustomFacility] = useState("");
  const [fasilitasSekitarText, setFasilitasSekitarText] = useState("");
  const [petaEmbedUrl, setPetaEmbedUrl] = useState("");
  const [description, setDescription] = useState("");

  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [brochureUrl, setBrochureUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);

  const [unggulan, setUnggulan] = useState(false);
  const [enableKpr, setEnableKpr] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isNew || !id) return;
    void (async () => {
      const res = await adminGetProperty(id);
      if (res.data) {
        const p = res.data;
        setTitle(p.title);
        setLokasi(p.lokasi);
        setTujuan(p.tujuan === "sewa" ? "sewa" : "jual");
        setStatus(
          p.status === "terjual" ||
            p.status === "tersewa" ||
            p.status === "siap_huni"
            ? p.status
            : "tersedia"
        );
        setTipe(p.tipe || "rumah_primary");
        setHarga(p.harga ? String(p.harga) : "");
        setLuasBangunan(p.luasBangunan ? String(p.luasBangunan) : "");
        setLuasTanah(p.luasTanah ? String(p.luasTanah) : "");
        setKamarTidur(p.kamarTidur ? String(p.kamarTidur) : "");
        setKamarMandi(p.kamarMandi ? String(p.kamarMandi) : "");
        setGarasi(p.garasi || "");
        setLegalitas(p.legalitasTerverifikasi || "");
        setKondisi(p.kondisi || "");
        setFasilitas(p.fasilitas || []);
        setFasilitasSekitarText((p.fasilitasSekitar || []).join("\n"));
        setPetaEmbedUrl(p.petaEmbedUrl || "");
        setDescription(p.description.replace(/<[^>]+>/g, ""));
        setImageUrls(
          p.imageUrls && p.imageUrls.length > 0
            ? p.imageUrls
            : p.gallery.map((g) => g.url)
        );
        setBrochureUrl(p.brochureUrl || "");
        setUnggulan(p.unggulan);
        setEnableKpr(p.enableKpr !== false);
      } else if (res.error) {
        setNotice(res.error);
      }
    })();
  }, [id, isNew]);

  const toggleFacility = (label: string) => {
    setFasilitas((prev) =>
      prev.includes(label) ? prev.filter((f) => f !== label) : [...prev, label]
    );
  };

  const addCustomFacility = () => {
    const clean = customFacility.trim();
    if (!clean) return;
    if (!fasilitas.includes(clean)) {
      setFasilitas((prev) => [...prev, clean]);
    }
    setCustomFacility("");
  };

  const uploadImageFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setUploading(true);
    setNotice(null);
    const uploaded: string[] = [];
    for (const file of list) {
      const res = await adminUploadMedia(file);
      if (res.error || !res.data?.url) {
        setNotice(res.error || `Gagal mengunggah ${file.name}.`);
      } else {
        uploaded.push(res.data.url);
      }
    }
    setUploading(false);
    if (uploaded.length > 0) {
      setImageUrls((prev) => [...prev, ...uploaded]);
    }
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || replaceIndex === null) return;
    setUploading(true);
    setNotice(null);
    const res = await adminUploadMedia(file);
    setUploading(false);
    if (res.error || !res.data?.url) {
      setNotice(res.error || "Gagal mengganti foto.");
      setReplaceIndex(null);
      return;
    }
    setImageUrls((prev) =>
      prev.map((u, idx) => (idx === replaceIndex ? res.data!.url : u))
    );
    setReplaceIndex(null);
  };

  const handleUploadBrochure = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPdf(true);
    setNotice(null);
    const res = await adminUploadMedia(file);
    setUploadingPdf(false);
    if (res.error || !res.data?.url) {
      setNotice(res.error || "Gagal mengunggah brosur PDF.");
      return;
    }
    setBrochureUrl(res.data.url);
  };

  const handleAddImageUrl = () => {
    const lines = newImageUrl
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setImageUrls((prev) => [...prev, ...lines]);
    setNewImageUrl("");
  };

  const handleMakePrimary = (idx: number) => {
    if (idx === 0) return;
    setImageUrls((prev) => {
      const chosen = prev[idx];
      if (!chosen) return prev;
      return [chosen, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await adminSaveProperty(isNew ? null : id!, {
      title,
      lokasi,
      tujuan,
      status,
      tipe,
      harga: harga ? Number(harga) : null,
      luasBangunan: luasBangunan ? Number(luasBangunan) : null,
      luasTanah: luasTanah ? Number(luasTanah) : null,
      kamarTidur: kamarTidur ? Number(kamarTidur) : null,
      kamarMandi: kamarMandi ? Number(kamarMandi) : null,
      garasi,
      legalitasTerverifikasi: legalitas,
      kondisi,
      fasilitas,
      fasilitasSekitar: fasilitasSekitarText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      petaEmbedUrl: petaEmbedUrl.trim(),
      description,
      imageUrls,
      brochureUrl: brochureUrl.trim(),
      unggulan,
      enableKpr,
    });
    setSaving(false);

    if (res.error) {
      setNotice(res.error);
      toast(res.error, "error");
      return;
    }
    toast(
      isNew ? "Properti baru berhasil ditambahkan." : "Perubahan properti disimpan.",
      "success"
    );
    navigate("/admin");
  };

  const handleDeleteUnit = async () => {
    if (isNew || !id) return;
    setDeleting(true);
    const res = await adminDeleteProperty(Number(id));
    setDeleting(false);
    setConfirmDeleteOpen(false);
    if (res.error) {
      setNotice(res.error);
      toast(res.error, "error");
      return;
    }
    toast(`Properti "${title || `ID ${id}`}" telah dihapus.`, "success");
    navigate("/admin");
  };

  const unitCode = isNew ? "ASK-BARU" : `ASK-${String(id).padStart(3, "0")}`;

  return (
    <AdminLayout
      eyebrow={`Daftar Properti / ${isNew ? "Tambah Unit" : "Edit Unit"}`}
      title={isNew ? "Tambah Properti Baru" : `Edit Unit: ${title || "..."}`}
      actions={
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/admin">Batal</Link>
          </Button>
          <Button
            type="submit"
            form="property-editor-form"
            variant="primary"
            size="sm"
            disabled={saving}
          >
            <Save aria-hidden="true" className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Properti"}
          </Button>
        </div>
      }
    >
      {/* Breadcrumb Back Link (matching FigCraft Frame 07 Header) */}
      <div className="mb-5">
        <Link
          to="/admin"
          className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-petrol-muted hover:text-petrol"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Kembali ke Daftar Properti
        </Link>
      </div>

      {notice ? (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-crimson/40 bg-crimson/5 px-4 py-3 text-xs font-medium text-crimson"
        >
          {notice}
        </div>
      ) : null}

      <form
        id="property-editor-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* LEFT COLUMN (8 cols): 3 Structured Sections matching FigCraft Frame 07 */}
        <div className="space-y-6 lg:col-span-8">
          {/* Section 1: Informasi Dasar */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-seafoam/40 pb-4">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Informasi Dasar
              </h2>
              <span className="rounded bg-seafoam-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-petrol">
                ID: {unitCode}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-title"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Nama Properti *
                </label>
                <input
                  id="ep-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Cluster Harmoni Residence 2 Lantai"
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                />
              </div>

              <div>
                <label
                  htmlFor="ep-lokasi"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Kawasan / Lokasi
                </label>
                <input
                  id="ep-lokasi"
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="Contoh: Tangerang Selatan"
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                />
              </div>

              <div>
                <label
                  htmlFor="ep-tujuan"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Tujuan Transaksi
                </label>
                <select
                  id="ep-tujuan"
                  value={tujuan}
                  onChange={(e) =>
                    setTujuan(e.target.value === "sewa" ? "sewa" : "jual")
                  }
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                >
                  <option value="jual">Dijual</option>
                  <option value="sewa">Disewa</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="ep-tipe"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Tipe Properti
                </label>
                <select
                  id="ep-tipe"
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                >
                  <option value="rumah_primary">Rumah Primary</option>
                  <option value="rumah_secondary">Rumah Secondary</option>
                  <option value="tanah_kavling">Tanah Kavling</option>
                  <option value="ruko">Ruko</option>
                  <option value="apartemen">Apartemen</option>
                  <option value="komersial">Properti Komersial</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="ep-leg"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Legalitas (kosongkan jika belum diverifikasi)
                </label>
                <input
                  id="ep-leg"
                  value={legalitas}
                  onChange={(e) => setLegalitas(e.target.value)}
                  placeholder="Contoh: SHM / HGB"
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="ep-harga"
                    className="block text-xs font-semibold text-petrol-muted"
                  >
                    Harga (Rupiah) *
                  </label>
                  {harga && Number(harga) > 0 ? (
                    <span className="font-serif text-xs font-semibold text-crimson">
                      Pratinjau: {formatRupiah(Number(harga))}
                    </span>
                  ) : null}
                </div>
                <input
                  id="ep-harga"
                  type="number"
                  min={0}
                  required
                  value={harga}
                  onChange={(e) => setHarga(e.target.value)}
                  placeholder="Contoh: 1450000000"
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-kondisi"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Kondisi Fisik (jujur & terverifikasi)
                </label>
                <input
                  id="ep-kondisi"
                  value={kondisi}
                  onChange={(e) => setKondisi(e.target.value)}
                  placeholder="Contoh: Bangunan terawat, siap huni, bebas banjir"
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-desc"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Deskripsi Properti
                </label>
                <textarea
                  id="ep-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan keunggulan tata ruang, lingkungan sekitar, dan informasi penting lainnya."
                  className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Spesifikasi Teknis & Fasilitas */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="mb-5 border-b border-seafoam/40 pb-4">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Spesifikasi Teknis & Fasilitas
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div>
                <label
                  htmlFor="ep-lb"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Luas Bangunan (m²)
                </label>
                <input
                  id="ep-lb"
                  type="number"
                  min={0}
                  value={luasBangunan}
                  onChange={(e) => setLuasBangunan(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
              </div>

              <div>
                <label
                  htmlFor="ep-lt"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Luas Tanah (m²)
                </label>
                <input
                  id="ep-lt"
                  type="number"
                  min={0}
                  value={luasTanah}
                  onChange={(e) => setLuasTanah(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
              </div>

              <div>
                <label
                  htmlFor="ep-kt"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Kamar Tidur
                </label>
                <input
                  id="ep-kt"
                  type="number"
                  min={0}
                  value={kamarTidur}
                  onChange={(e) => setKamarTidur(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
              </div>

              <div>
                <label
                  htmlFor="ep-km"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Kamar Mandi
                </label>
                <input
                  id="ep-km"
                  type="number"
                  min={0}
                  value={kamarMandi}
                  onChange={(e) => setKamarMandi(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label
                  htmlFor="ep-garasi"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Garasi
                </label>
                <input
                  id="ep-garasi"
                  value={garasi}
                  onChange={(e) => setGarasi(e.target.value)}
                  placeholder="2 Mobil"
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
              </div>
            </div>

            {/* Fasilitas Unggulan Chips */}
            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold text-petrol-muted">
                Fasilitas Unggulan
              </p>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...PRESET_FACILITIES, ...fasilitas])).map(
                  (item) => {
                    const selected = fasilitas.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleFacility(item)}
                        className={`min-h-10 rounded-md px-3 text-xs font-semibold transition-colors ${
                          selected
                            ? "bg-petrol text-white"
                            : "border border-seafoam/60 bg-canvas text-petrol hover:bg-seafoam-soft"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {item}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  id="ep-custom-fac"
                  type="text"
                  value={customFacility}
                  onChange={(e) => setCustomFacility(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomFacility();
                    }
                  }}
                  placeholder="Tambah fasilitas lain (contoh: Kolam Renang Privat)"
                  className="min-h-11 flex-1 rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCustomFacility}
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Tambah
                </Button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ep-sekitar"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Fasilitas Sekitar (1 item per baris)
                </label>
                <textarea
                  id="ep-sekitar"
                  rows={3}
                  value={fasilitasSekitarText}
                  onChange={(e) => setFasilitasSekitarText(e.target.value)}
                  placeholder={"5 menit ke Tol\nDekat RS & Sekolah"}
                  className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
                />
              </div>

              <div>
                <label
                  htmlFor="ep-peta"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  URL Embed Google Maps (Opsional)
                </label>
                <input
                  id="ep-peta"
                  type="url"
                  value={petaEmbedUrl}
                  onChange={(e) => setPetaEmbedUrl(e.target.value)}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
                <p className="mt-1.5 text-[11px] text-petrol-muted">
                  Kosongkan bila koordinat lokasi unit belum diverifikasi.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: Galeri Foto & Brosur PDF (matching FigCraft Frame 07) */}
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-seafoam/40 pb-4">
              <h2 className="font-serif text-lg font-medium text-petrol">
                Galeri Foto & Brosur PDF
              </h2>
              <span className="rounded bg-seafoam-soft px-2.5 py-1 text-xs font-semibold text-petrol">
                {imageUrls.length} Foto Terunggah
              </span>
            </div>

            {/* Drag & Drop Zone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) {
                  void uploadImageFiles(e.dataTransfer.files);
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${
                isDragging
                  ? "border-crimson bg-seafoam-soft"
                  : "border-seafoam/70 bg-canvas hover:bg-seafoam-soft/50"
              }`}
            >
              <ImagePlus aria-hidden="true" className="h-8 w-8 text-petrol" />
              <p className="mt-2 text-sm font-semibold text-petrol">
                {uploading
                  ? "Mengunggah foto ke WordPress..."
                  : "Seret & lepas foto arsitektural di sini atau klik untuk memilih file"}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-petrol-muted">
                JPG, PNG, WEBP (MAKS. 10 MB PER FILE)
              </p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploading}
                onChange={(e) => {
                  if (e.target.files?.length) {
                    void uploadImageFiles(e.target.files);
                  }
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {/* Hidden input for "Ganti" single photo action */}
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleReplaceFile(e)}
              className="sr-only"
            />

            {/* Quick External URL Input (Pinterest / Media URL) */}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                id="ep-images"
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddImageUrl();
                  }
                }}
                placeholder="Atau tempel URL foto (mis. https://i.pinimg.com/...)"
                className="min-h-11 flex-1 rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddImageUrl}
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Tambah URL Foto
              </Button>
            </div>

            {/* Uploaded Photos Grid with Foto Utama / Ganti / Hapus */}
            {imageUrls.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {imageUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="overflow-hidden rounded-lg border border-seafoam/60 bg-canvas"
                  >
                    <div className="relative aspect-[4/3] bg-seafoam-soft">
                      <img
                        src={url}
                        alt={`Foto properti ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 ? (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-petrol px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                          <Star aria-hidden="true" className="h-3 w-3" />
                          Foto Utama
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 p-2.5 text-xs">
                      {idx > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleMakePrimary(idx)}
                          className="font-semibold text-petrol hover:underline"
                        >
                          Jadikan Utama
                        </button>
                      ) : (
                        <span className="text-[11px] text-petrol-muted">
                          Cover Katalog
                        </span>
                      )}
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setReplaceIndex(idx);
                            replaceInputRef.current?.click();
                          }}
                          className="font-semibold text-petrol hover:underline"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="font-semibold text-crimson hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Brosur PDF Section */}
            <div className="mt-6 border-t border-seafoam/40 pt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ep-brochure"
                  className="flex items-center gap-1.5 text-xs font-semibold text-petrol-muted"
                >
                  <FileText aria-hidden="true" className="h-4 w-4 text-petrol" />
                  Brosur PDF Properti (Opsional)
                </label>
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded border border-seafoam/70 bg-seafoam-soft px-3 text-xs font-semibold text-petrol hover:bg-seafoam/40">
                  <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{uploadingPdf ? "Mengunggah..." : "Unggah PDF"}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    disabled={uploadingPdf}
                    onChange={(e) => void handleUploadBrochure(e)}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  id="ep-brochure"
                  type="url"
                  value={brochureUrl}
                  onChange={(e) => setBrochureUrl(e.target.value)}
                  placeholder="https://.../brosur-unit.pdf"
                  className="min-h-11 flex-1 rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                />
                {brochureUrl ? (
                  <button
                    type="button"
                    onClick={() => setBrochureUrl("")}
                    aria-label="Hapus tautan brosur PDF"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-seafoam/60 text-crimson hover:bg-canvas"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (4 cols): Sticky Publikasi & Visibilitas matching FigCraft Frame 07 */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:col-span-4">
          <section className="rounded-lg border border-seafoam/60 bg-surface p-6">
            <h2 className="border-b border-seafoam/40 pb-4 font-serif text-lg font-medium text-petrol">
              Publikasi & Visibilitas
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="ep-status"
                  className="mb-1.5 block text-xs font-semibold text-petrol-muted"
                >
                  Status Unit
                </label>
                <select
                  id="ep-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(
                      e.target.value === "terjual" ||
                        e.target.value === "tersewa" ||
                        e.target.value === "siap_huni"
                        ? e.target.value
                        : "tersedia"
                    )
                  }
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                >
                  <option value="tersedia">Tersedia</option>
                  <option value="siap_huni">Siap Huni</option>
                  <option value="terjual">Terjual</option>
                  <option value="tersewa">Tersewa</option>
                </select>
              </div>

              {/* Toggle: Sorotan Utama Beranda */}
              <div className="flex items-start justify-between gap-4 border-t border-seafoam/30 pt-4">
                <div>
                  <p className="text-sm font-semibold text-petrol">
                    Sorotan Utama Beranda
                  </p>
                  <p className="mt-0.5 text-xs text-petrol-muted">
                    Tampilkan di bagian unggulan halaman depan.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={unggulan}
                  aria-label="Sorotan Utama Beranda"
                  onClick={() => setUnggulan((v) => !v)}
                  className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    unggulan ? "bg-crimson" : "bg-seafoam/60"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      unggulan ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle: Aktifkan Kalkulator KPR */}
              <div className="flex items-start justify-between gap-4 border-t border-seafoam/30 pt-4">
                <div>
                  <p className="text-sm font-semibold text-petrol">
                    Aktifkan Kalkulator KPR
                  </p>
                  <p className="mt-0.5 text-xs text-petrol-muted">
                    Sediakan simulasi cicilan pada halaman detail.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enableKpr}
                  aria-label="Aktifkan Kalkulator KPR"
                  onClick={() => setEnableKpr((v) => !v)}
                  className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    enableKpr ? "bg-petrol" : "bg-seafoam/60"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enableKpr ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Mini Live Card Preview */}
              <div className="border-t border-seafoam/30 pt-4">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-petrol-muted">
                  Pratinjau Singkat Katalog
                </p>
                <div className="overflow-hidden rounded border border-seafoam/50 bg-canvas">
                  {imageUrls[0] ? (
                    <img
                      src={imageUrls[0]}
                      alt="Pratinjau cover"
                      referrerPolicy="no-referrer"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-seafoam-soft text-xs text-petrol-muted">
                      Belum ada foto utama
                    </div>
                  )}
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-petrol">
                      {title || "Nama Properti"}
                    </p>
                    <p className="truncate text-[11px] text-petrol-muted">
                      {lokasi || "Lokasi belum diisi"}
                    </p>
                    <p className="mt-1 font-serif text-sm font-semibold text-crimson">
                      {harga && Number(harga) > 0
                        ? formatRupiah(Number(harga))
                        : "Hubungi Kami"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Save + Delete Buttons */}
              <div className="space-y-2 border-t border-seafoam/30 pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving}
                  className="w-full"
                >
                  <Save aria-hidden="true" className="h-4 w-4" />
                  {saving ? "Menyimpan..." : "Simpan Properti"}
                </Button>

                {!isNew ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={deleting}
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="w-full border-crimson/50 text-crimson hover:bg-crimson/10"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                    {deleting ? "Menghapus..." : "Hapus Properti"}
                  </Button>
                ) : null}
              </div>
            </div>
          </section>
        </aside>
      </form>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Hapus Properti?"
        description={`Properti "${title || `ID ${id}`}" akan dipindahkan ke tempat sampah WordPress dan tidak lagi tampil di katalog publik.`}
        loading={deleting}
        onConfirm={handleDeleteUnit}
      />
    </AdminLayout>
  );
}
