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
  getAdminToken,
} from "~/lib/admin-api";
import {
  formatRentalPeriod,
  formatRupiah,
  htmlToEditableText,
} from "~/lib/utils";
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

const INPUT_CLASS =
  "h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";
const TEXTAREA_CLASS =
  "w-full rounded-[18px] border border-[#E6DDD9] bg-[#FFF7F5] px-4 py-3 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]";

export default function AdminEditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isNew = !id || id === "baru";
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [tujuan, setTujuan] = useState<"jual" | "sewa">("jual");
  const [periodeSewa, setPeriodeSewa] = useState<"tahun" | "bulan">("tahun");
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
  const [whatsappNumber, setWhatsappNumber] = useState("");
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
  const [loading, setLoading] = useState(!isNew);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isNew || !id || !getAdminToken()) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    void (async () => {
      const res = await adminGetProperty(id);
      if (!active) return;
      if (res.data) {
        const p = res.data;
        setTitle(p.title);
        setLokasi(p.lokasi);
        setTujuan(p.tujuan === "sewa" ? "sewa" : "jual");
        setPeriodeSewa(p.periodeSewa === "bulan" ? "bulan" : "tahun");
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
        setWhatsappNumber(p.whatsappNumber || "");
        setKondisi(p.kondisi || "");
        setFasilitas(p.fasilitas || []);
        setFasilitasSekitarText((p.fasilitasSekitar || []).join("\n"));
        setPetaEmbedUrl(p.petaEmbedUrl || "");
        setDescription(htmlToEditableText(p.description));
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
      setLoading(false);
    })();
    return () => {
      active = false;
    };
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
      periodeSewa,
      status,
      tipe,
      harga: harga ? Number(harga) : null,
      luasBangunan: luasBangunan ? Number(luasBangunan) : null,
      luasTanah: luasTanah ? Number(luasTanah) : null,
      kamarTidur: kamarTidur ? Number(kamarTidur) : null,
      kamarMandi: kamarMandi ? Number(kamarMandi) : null,
      garasi,
      legalitasTerverifikasi: legalitas,
      whatsappNumber: whatsappNumber.trim(),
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
      isNew
        ? "Properti baru berhasil ditambahkan."
        : "Perubahan properti disimpan.",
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
      eyebrow={`Daftar Properti · ${isNew ? "Tambah Unit" : "Edit Unit"}`}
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
            disabled={saving || loading}
          >
            <Save aria-hidden="true" className="h-4 w-4" />
            {loading ? "Memuat..." : saving ? "Menyimpan..." : "Simpan Properti"}
          </Button>
        </div>
      }
    >
      <div className="mb-5">
        <Link
          to="/admin"
          className="group inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#526770] hover:text-[#18292F]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DDD9] bg-white group-hover:border-[#2B687B]">
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          </span>
          <span>Kembali ke Daftar Properti</span>
        </Link>
      </div>

      {notice ? (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#F5C5C4] bg-[#FFF0EF] px-4 py-3 text-xs font-medium text-[#DB1B1A]"
        >
          {notice}
        </div>
      ) : null}

      <form
        id="property-editor-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* LEFT COLUMN (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Section 1: Informasi Dasar */}
          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#F0EAE7] pb-4">
              <div>
                <p className="font-editorial text-xl leading-none text-[#2B687B]">
                  Langkah 01
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                  Informasi Dasar
                </h2>
              </div>
              <span className="rounded-full bg-[#E8F4F3] px-3 py-1 font-mono text-[11px] font-semibold text-[#1C4856]">
                {unitCode}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-title"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Nama Properti *
                </label>
                <input
                  id="ep-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Cluster Harmoni Residence 2 Lantai"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="ep-lokasi"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Kawasan / Lokasi
                </label>
                <input
                  id="ep-lokasi"
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="Contoh: Tangerang Selatan"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="ep-tujuan"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Tujuan Transaksi
                </label>
                <select
                  id="ep-tujuan"
                  value={tujuan}
                  onChange={(e) =>
                    setTujuan(e.target.value === "sewa" ? "sewa" : "jual")
                  }
                  className={INPUT_CLASS}
                >
                  <option value="jual">Dijual</option>
                  <option value="sewa">Disewa</option>
                </select>
              </div>

              {tujuan === "sewa" ? (
                <div>
                  <label
                    htmlFor="ep-periode-sewa"
                    className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                  >
                    Periode Sewa
                  </label>
                  <select
                    id="ep-periode-sewa"
                    value={periodeSewa}
                    onChange={(e) =>
                      setPeriodeSewa(
                        e.target.value === "bulan" ? "bulan" : "tahun"
                      )
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="tahun">Per Tahun</option>
                    <option value="bulan">Per Bulan</option>
                  </select>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="ep-tipe"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Tipe Properti
                </label>
                <select
                  id="ep-tipe"
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value)}
                  className={INPUT_CLASS}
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
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Legalitas (kosongkan jika belum diverifikasi)
                </label>
                <input
                  id="ep-leg"
                  value={legalitas}
                  onChange={(e) => setLegalitas(e.target.value)}
                  placeholder="Contoh: SHM / HGB"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-whatsapp"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Nomor WhatsApp Agen Properti (Opsional)
                </label>
                <input
                  id="ep-whatsapp"
                  type="tel"
                  inputMode="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="62812xxxxxxxx"
                  className={INPUT_CLASS}
                />
                <p className="mt-1.5 text-[11px] text-[#526770]">
                  Format 62812xxxxxxxx. Kosongkan untuk memakai nomor WhatsApp
                  resmi di halaman Pengaturan.
                </p>
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="ep-harga"
                    className="block text-xs font-semibold text-[#18292F]"
                  >
                    Harga (Rupiah) *
                  </label>
                  {harga && Number(harga) > 0 ? (
                    <span className="font-display text-xs font-bold tabular-nums text-[#DB1B1A]">
                      Pratinjau: {formatRupiah(Number(harga))}
                      {tujuan === "sewa"
                        ? ` ${formatRentalPeriod(periodeSewa, "slash")}`
                        : ""}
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
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-kondisi"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Kondisi Fisik (jujur & terverifikasi)
                </label>
                <input
                  id="ep-kondisi"
                  value={kondisi}
                  onChange={(e) => setKondisi(e.target.value)}
                  placeholder="Contoh: Bangunan terawat, siap huni, bebas banjir"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ep-desc"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Deskripsi Properti
                </label>
                <textarea
                  id="ep-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan keunggulan tata ruang, lingkungan sekitar, dan informasi penting lainnya."
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Section 2: Spesifikasi Teknis & Fasilitas */}
          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
            <div className="mb-5 border-b border-[#F0EAE7] pb-4">
              <p className="font-editorial text-xl leading-none text-[#2B687B]">
                Langkah 02
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                Spesifikasi Teknis & Fasilitas
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div>
                <label
                  htmlFor="ep-lb"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  LB (m²)
                </label>
                <input
                  id="ep-lb"
                  type="number"
                  min={0}
                  value={luasBangunan}
                  onChange={(e) => setLuasBangunan(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label
                  htmlFor="ep-lt"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  LT (m²)
                </label>
                <input
                  id="ep-lt"
                  type="number"
                  min={0}
                  value={luasTanah}
                  onChange={(e) => setLuasTanah(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label
                  htmlFor="ep-kt"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Kamar Tidur
                </label>
                <input
                  id="ep-kt"
                  type="number"
                  min={0}
                  value={kamarTidur}
                  onChange={(e) => setKamarTidur(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label
                  htmlFor="ep-km"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Kamar Mandi
                </label>
                <input
                  id="ep-km"
                  type="number"
                  min={0}
                  value={kamarMandi}
                  onChange={(e) => setKamarMandi(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label
                  htmlFor="ep-garasi"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Garasi
                </label>
                <input
                  id="ep-garasi"
                  value={garasi}
                  onChange={(e) => setGarasi(e.target.value)}
                  placeholder="2 Mobil"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Fasilitas Chips */}
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-semibold text-[#18292F]">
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
                        className={`min-h-10 rounded-full px-4 text-xs font-semibold transition-all ask-press ${
                          selected
                            ? "bg-[#2B687B] text-white shadow-xs"
                            : "border border-[#E5DDD9] bg-[#FFF7F5] text-[#18292F] hover:border-[#8CC7C3]"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {item}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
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
                  aria-label="Tambah fasilitas tambahan"
                  placeholder="Tambah fasilitas lain (contoh: Kolam Renang Privat)"
                  className={`${INPUT_CLASS} min-w-0 flex-1`}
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
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  Fasilitas Sekitar (1 item per baris)
                </label>
                <textarea
                  id="ep-sekitar"
                  rows={3}
                  value={fasilitasSekitarText}
                  onChange={(e) => setFasilitasSekitarText(e.target.value)}
                  placeholder={"5 menit ke Tol\nDekat RS & Sekolah"}
                  className={TEXTAREA_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="ep-peta"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
                >
                  URL Embed Google Maps (Opsional)
                </label>
                <input
                  id="ep-peta"
                  type="url"
                  value={petaEmbedUrl}
                  onChange={(e) => setPetaEmbedUrl(e.target.value)}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className={INPUT_CLASS}
                />
                <p className="mt-1.5 pl-2 text-[11px] text-[#526770]">
                  Kosongkan bila koordinat lokasi unit belum diverifikasi.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: Galeri Foto & Brosur PDF */}
          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#F0EAE7] pb-4">
              <div>
                <p className="font-editorial text-xl leading-none text-[#2B687B]">
                  Langkah 03
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                  Galeri Foto & Brosur PDF
                </h2>
              </div>
              <span className="rounded-full bg-[#E8F4F3] px-3 py-1 text-xs font-semibold tabular-nums text-[#1C4856]">
                {imageUrls.length} Foto
              </span>
            </div>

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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-[22px] border-2 border-dashed px-6 py-8 text-center transition-colors ${
                isDragging
                  ? "border-[#DB1B1A] bg-[#E8F4F3]"
                  : "border-[#D4CBC7] bg-[#FFF7F5] hover:border-[#8CC7C3] hover:bg-[#E8F4F3]/50"
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F4F3] text-[#2B687B]">
                <ImagePlus aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#18292F]">
                {uploading
                  ? "Mengunggah foto ke WordPress..."
                  : "Seret & lepas foto properti di sini atau klik untuk memilih file"}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-[#526770]">
                JPG, PNG, WEBP (Maks. 10 MB per file)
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

            <input
              ref={replaceInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleReplaceFile(e)}
              className="sr-only"
            />

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                id="ep-images"
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddImageUrl();
                  }
                }}
                aria-label="URL foto properti"
                placeholder="Atau tempel URL foto (mis. https://...)"
                className={`${INPUT_CLASS} min-w-0 flex-1`}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddImageUrl}
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Tambah URL
              </Button>
            </div>

            {imageUrls.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {imageUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="overflow-hidden rounded-[18px] border border-[#EAE2DE] bg-[#FFF7F5]"
                  >
                    <div className="relative aspect-[4/3] bg-[#E8F4F3]">
                      <img
                        src={url}
                        alt={`Foto properti ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 ? (
                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#18292F]/80 px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
                          <Star aria-hidden="true" className="h-3 w-3" />
                          Foto Utama
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 p-3 text-xs">
                      {idx > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleMakePrimary(idx)}
                          className="font-semibold text-[#2B687B] hover:underline"
                        >
                          Jadikan Utama
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#526770]">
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
                          className="font-semibold text-[#18292F] hover:underline"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="font-semibold text-[#DB1B1A] hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Brosur PDF */}
            <div className="mt-6 border-t border-[#F0EAE7] pt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ep-brochure"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#18292F]"
                >
                  <FileText
                    aria-hidden="true"
                    className="h-4 w-4 text-[#2B687B]"
                  />
                  Brosur PDF Properti (Opsional)
                </label>
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#CFE4E2] bg-[#E8F4F3] px-3.5 text-xs font-semibold text-[#1C4856] hover:bg-[#D5EBE8] ask-press">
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
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="ep-brochure"
                  type="url"
                  value={brochureUrl}
                  onChange={(e) => setBrochureUrl(e.target.value)}
                  placeholder="https://.../brosur-unit.pdf"
                  className={`${INPUT_CLASS} min-w-0 flex-1`}
                />
                {brochureUrl ? (
                  <button
                    type="button"
                    onClick={() => setBrochureUrl("")}
                    aria-label="Hapus tautan brosur PDF"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DDD9] text-[#DB1B1A] hover:bg-[#FFF0EF]"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (4 cols): Sticky Publikasi & Visibilitas */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <section className="rounded-[26px] border border-[#EAE2DE] bg-white p-6 shadow-xs">
            <div className="border-b border-[#F0EAE7] pb-4">
              <p className="font-editorial text-xl leading-none text-[#2B687B]">
                Visibilitas
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[#18292F]">
                Publikasi Unit
              </h2>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="ep-status"
                  className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                  className={INPUT_CLASS}
                >
                  <option value="tersedia">Tersedia</option>
                  <option value="siap_huni">Siap Huni</option>
                  <option value="terjual">Terjual</option>
                  <option value="tersewa">Tersewa</option>
                </select>
              </div>

              <div className="flex items-start justify-between gap-4 border-t border-[#F0EAE7] pt-4">
                <div>
                  <p className="text-sm font-semibold text-[#18292F]">
                    Sorotan Utama Beranda
                  </p>
                  <p className="mt-0.5 text-xs text-[#526770]">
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
                    unggulan ? "bg-[#DB1B1A]" : "bg-[#D4CBC7]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      unggulan ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 border-t border-[#F0EAE7] pt-4">
                <div>
                  <p className="text-sm font-semibold text-[#18292F]">
                    Aktifkan Kalkulator KPR
                  </p>
                  <p className="mt-0.5 text-xs text-[#526770]">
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
                    enableKpr ? "bg-[#2B687B]" : "bg-[#D4CBC7]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      enableKpr ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Mini Live Card Preview matching public PropertyCard */}
              <div className="border-t border-[#F0EAE7] pt-4">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#526770]">
                  Pratinjau Kartu Katalog
                </p>
                <div className="rounded-[20px] border border-[#EAE2DE] bg-[#FFF7F5] p-2">
                  {imageUrls[0] ? (
                    <img
                      src={imageUrls[0]}
                      alt="Pratinjau cover"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full rounded-[14px] object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center rounded-[14px] bg-[#E8F4F3] text-xs text-[#526770]">
                      Belum ada foto utama
                    </div>
                  )}
                  <div className="px-2 pb-1.5 pt-3">
                    <p className="truncate text-[11px] text-[#526770]">
                      {lokasi || "Lokasi belum diisi"}
                    </p>
                    <p className="truncate font-display text-sm font-bold text-[#18292F]">
                      {title || "Nama Properti"}
                    </p>
                    <p className="mt-1.5 font-display text-sm font-bold tabular-nums text-[#DB1B1A]">
                      {harga && Number(harga) > 0
                        ? formatRupiah(Number(harga))
                        : "Hubungi Agen"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-[#F0EAE7] pt-4">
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
                    className="w-full border-[#F5C5C4] text-[#DB1B1A] hover:border-[#DB1B1A] hover:bg-[#FFF0EF]"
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
