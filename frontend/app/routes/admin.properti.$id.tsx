import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { adminGetProperty, adminSaveProperty } from "~/lib/admin-api";
import { AdminLayout } from "~/components/admin/admin-layout";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Editor Properti | Admin Amanah Selaras Karya" }];
}

export default function AdminEditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === "baru";

  const [title, setTitle] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [tujuan, setTujuan] = useState<"jual" | "sewa">("jual");
  const [tipe, setTipe] = useState("rumah_primary");
  const [harga, setHarga] = useState("");
  const [luasBangunan, setLuasBangunan] = useState("");
  const [luasTanah, setLuasTanah] = useState("");
  const [kamarTidur, setKamarTidur] = useState("");
  const [garasi, setGarasi] = useState("");
  const [legalitas, setLegalitas] = useState("");
  const [kondisi, setKondisi] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrlsText, setImageUrlsText] = useState("");
  const [unggulan, setUnggulan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isNew || !id) return;
    void (async () => {
      const res = await adminGetProperty(id);
      if (res.data) {
        const p = res.data;
        setTitle(p.title);
        setLokasi(p.lokasi);
        setTujuan(p.tujuan === "sewa" ? "sewa" : "jual");
        setTipe(p.tipe || "rumah_primary");
        setHarga(p.harga ? String(p.harga) : "");
        setLuasBangunan(p.luasBangunan ? String(p.luasBangunan) : "");
        setLuasTanah(p.luasTanah ? String(p.luasTanah) : "");
        setKamarTidur(p.kamarTidur ? String(p.kamarTidur) : "");
        setGarasi(p.garasi || "");
        setLegalitas(p.legalitasTerverifikasi || "");
        setKondisi(p.kondisi || "");
        setDescription(p.description.replace(/<[^>]+>/g, ""));
        setImageUrlsText(
          (p.imageUrls && p.imageUrls.length > 0
            ? p.imageUrls
            : p.gallery.map((g) => g.url)
          ).join("\n")
        );
        setUnggulan(p.unggulan);
      }
    })();
  }, [id, isNew]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await adminSaveProperty(isNew ? null : id!, {
      title,
      lokasi,
      tujuan,
      tipe,
      harga: harga ? Number(harga) : null,
      luasBangunan: luasBangunan ? Number(luasBangunan) : null,
      luasTanah: luasTanah ? Number(luasTanah) : null,
      kamarTidur: kamarTidur ? Number(kamarTidur) : null,
      garasi,
      legalitasTerverifikasi: legalitas,
      kondisi,
      description,
      imageUrls: imageUrlsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      unggulan,
    });
    setSaving(false);

    if (res.error) {
      setNotice(res.error);
      return;
    }
    navigate("/admin");
  };

  return (
    <AdminLayout
      eyebrow="Editor Unit Properti"
      title={isNew ? "Tambah Properti Baru" : `Edit Properti: ${title || "..."}`}
      actions={
        <Button asChild variant="outline" size="sm">
          <Link to="/admin">Kembali</Link>
        </Button>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl space-y-6 rounded-lg border border-seafoam/60 bg-surface p-6 sm:p-8"
      >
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
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
            />
          </div>

          <div>
            <label
              htmlFor="ep-harga"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Harga (Rupiah)
            </label>
            <input
              id="ep-harga"
              type="number"
              min={0}
              value={harga}
              onChange={(e) => setHarga(e.target.value)}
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
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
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
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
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
              className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
            />
          </div>

          <div>
            <label
              htmlFor="ep-leg"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              Legalitas Terverifikasi (kosongkan jika belum diverifikasi)
            </label>
            <input
              id="ep-leg"
              value={legalitas}
              onChange={(e) => setLegalitas(e.target.value)}
              placeholder="Contoh: SHM"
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
              className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="ep-images"
              className="mb-1.5 block text-xs font-semibold text-petrol-muted"
            >
              URL Foto Properti (1 URL per baris, misalnya dari Pinterest atau Media)
            </label>
            <textarea
              id="ep-images"
              rows={3}
              value={imageUrlsText}
              onChange={(e) => setImageUrlsText(e.target.value)}
              placeholder="https://i.pinimg.com/736x/..."
              className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
            />
            {imageUrlsText.trim() ? (
              <div className="mt-3 flex flex-wrap gap-3">
                {imageUrlsText
                  .split(/\r?\n/)
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((url, idx) => (
                    <img
                      key={`${url}-${idx}`}
                      src={url}
                      alt={`Pratinjau foto ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-20 w-28 rounded border border-seafoam/60 object-cover bg-seafoam-soft"
                    />
                  ))}
              </div>
            ) : null}
          </div>

          <label className="flex items-center gap-2.5 text-sm text-petrol sm:col-span-2">
            <input
              type="checkbox"
              checked={unggulan}
              onChange={(e) => setUnggulan(e.target.checked)}
              className="h-4 w-4 accent-crimson"
            />
            <span>Tampilkan sebagai Sorotan Utama di Beranda</span>
          </label>
        </div>

        {notice ? (
          <p role="alert" className="text-xs text-crimson">
            {notice}
          </p>
        ) : null}

        <div className="flex justify-end gap-3 border-t border-seafoam/40 pt-5">
          <Button asChild variant="outline">
            <Link to="/admin">Batal</Link>
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Properti"}
          </Button>
        </div>
      </form>
    </AdminLayout>
  );
}
