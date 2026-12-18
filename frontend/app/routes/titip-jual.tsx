import { useState } from "react";
import { useOutletContext } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { submitInquiry, type BusinessSettings } from "~/lib/wp-api";
import { titipJualSchema, type TitipJualFormValues } from "~/lib/validation";
import { buildWhatsAppUrl, propertyTypeLabel } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/toast";

export function meta() {
  const title = "Titip Jual / Sewa Properti | Amanah Selaras Karya";
  const desc =
    "Titipkan properti Anda untuk dipasarkan oleh tim Amanah Selaras Karya secara transparan tanpa biaya tersembunyi.";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

export default function TitipJualPage() {
  const { toast } = useToast();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [submitState, setSubmitState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    message?: string;
    waFallbackUrl?: string | null;
  }>({ status: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TitipJualFormValues>({
    resolver: zodResolver(titipJualSchema),
    defaultValues: {
      tujuan: "jual",
      tipe: "rumah_secondary",
      lokasi: "",
      nama: "",
      whatsapp: "",
      catatan: "",
      website: "",
    },
  });

  const onSubmit = async (values: TitipJualFormValues) => {
    setSubmitState({ status: "submitting" });
    const waText = `Halo Amanah Selaras Karya, saya ${values.nama} ingin menitipkan properti (${values.tujuan.toUpperCase()} - ${propertyTypeLabel(values.tipe)}) di ${values.lokasi}.${values.catatan ? ` Catatan: ${values.catatan}` : ""}`;
    const waFallbackUrl = buildWhatsAppUrl(settings.whatsappNumber, waText);

    const res = await submitInquiry({
      jenis: "titip_jual",
      nama: values.nama,
      whatsapp: values.whatsapp,
      lokasi: values.lokasi,
      tipe: values.tipe,
      tujuan: values.tujuan,
      catatan: values.catatan,
      persetujuan: values.persetujuan,
      website: values.website,
    });

    if (res.error || !res.data?.ok) {
      const errMsg =
        res.error ||
        "Pengajuan gagal dikirim ke server. Anda dapat mencoba lagi atau mengirim langsung melalui WhatsApp.";
      setSubmitState({
        status: "error",
        message: errMsg,
        waFallbackUrl,
      });
      toast(errMsg, "error");
      return;
    }

    setSubmitState({
      status: "success",
      message: res.data.message,
      waFallbackUrl,
    });
    toast("Pengajuan titip jual/sewa berhasil dikirim.", "success");
    reset();
  };

  return (
    <div className="pb-16">
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Layanan Pemilik Aset • Titip Jual & Sewa
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-petrol sm:text-4xl">
            Titipkan Properti Anda dengan Pemasaran Amanah & Terukur
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-petrol-muted">
            Kami membantu memasarkan rumah tinggal, tanah kavling, ruko,
            apartemen, hingga properti komersial secara transparan. Ketentuan
            kerja sama dibahas secara jelas sebelum pemasaran dimulai.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 5 Cols: Manfaat & Alur */}
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-serif text-2xl font-medium text-petrol">
              Alur & Manfaat Layanan
            </h2>

            <div className="rounded-lg border border-seafoam/50 bg-seafoam-soft p-5">
              <h3 className="text-sm font-semibold text-petrol">
                1. Konsultasi & Verifikasi Data Unit
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-petrol-muted">
                Tim meninjau informasi lokasi, spesifikasi, harga penawaran, dan
                kelengkapan dokumen agar informasi ke calon pembeli tetap
                akurat.
              </p>
            </div>

            <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
              <h3 className="text-sm font-semibold text-petrol">
                2. Pemasaran Transparan Tanpa Biaya Tersembunyi
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-petrol-muted">
                Ketentuan kerja sama dan komisi broker disepakati di awal secara
                terbuka tanpa janji waktu terjual di luar kendali pasar.
              </p>
            </div>

            <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
              <h3 className="text-sm font-semibold text-petrol">
                3. Pendampingan Survei & Negosiasi Langsung
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-petrol-muted">
                Kami membantu menyaring calon pembeli/penyewa, menjadwalkan
                survei lokasi, dan memfasilitasi negosiasi langsung bersama Anda.
              </p>
            </div>
          </div>

          {/* Right 7 Cols: Form */}
          <div className="rounded-lg border border-seafoam/50 bg-surface p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-petrol">
              Formulir Titip Jual / Sewa Properti
            </h2>
            <p className="mt-1 text-xs text-petrol-muted">
              Isi data minimum berikut agar tim kami dapat menindaklanjuti
              konsultasi properti Anda.
            </p>

            {submitState.status === "success" ? (
              <div
                role="status"
                className="mt-6 space-y-4 rounded-lg border border-seafoam bg-seafoam-soft p-6"
              >
                <p className="flex items-center gap-2 font-semibold text-petrol">
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                  Permintaan Berhasil Dikirim
                </p>
                <p className="text-sm text-petrol-muted">
                  {submitState.message}
                </p>
                <div className="flex flex-wrap gap-3">
                  {submitState.waFallbackUrl ? (
                    <Button asChild variant="primary">
                      <a
                        href={submitState.waFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle aria-hidden="true" className="h-4 w-4" />
                        Lanjut ke WhatsApp
                      </a>
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSubmitState({ status: "idle" })}
                  >
                    Kirim Properti Lainnya
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-4"
              >
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register("website")}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tj-tujuan"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                    >
                      Status Transaksi (Jual / Sewa) *
                    </label>
                    <select
                      id="tj-tujuan"
                      {...register("tujuan")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    >
                      <option value="jual">Titip Jual</option>
                      <option value="sewa">Titip Sewa</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tj-tipe"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                    >
                      Tipe Properti *
                    </label>
                    <select
                      id="tj-tipe"
                      {...register("tipe")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                    >
                      <option value="rumah_secondary">Rumah Secondary</option>
                      <option value="rumah_primary">Rumah Primary</option>
                      <option value="tanah_kavling">Tanah Kavling</option>
                      <option value="ruko">Ruko</option>
                      <option value="apartemen">Apartemen</option>
                      <option value="komersial">Properti Komersial</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tj-lokasi"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                  >
                    Lokasi Properti *
                  </label>
                  <input
                    id="tj-lokasi"
                    type="text"
                    placeholder="Kota, kecamatan, atau nama kawasan"
                    aria-invalid={Boolean(errors.lokasi)}
                    aria-describedby={errors.lokasi ? "tj-lokasi-err" : undefined}
                    {...register("lokasi")}
                    className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                  />
                  {errors.lokasi ? (
                    <p id="tj-lokasi-err" className="mt-1 text-xs text-crimson">
                      {errors.lokasi.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tj-nama"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                    >
                      Nama Pemilik *
                    </label>
                    <input
                      id="tj-nama"
                      type="text"
                      placeholder="Masukkan nama lengkap"
                      aria-invalid={Boolean(errors.nama)}
                      aria-describedby={errors.nama ? "tj-nama-err" : undefined}
                      {...register("nama")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                    {errors.nama ? (
                      <p id="tj-nama-err" className="mt-1 text-xs text-crimson">
                        {errors.nama.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="tj-wa"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                    >
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      id="tj-wa"
                      type="tel"
                      placeholder="0812xxxxxxxx"
                      aria-invalid={Boolean(errors.whatsapp)}
                      aria-describedby={errors.whatsapp ? "tj-wa-err" : undefined}
                      {...register("whatsapp")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                    {errors.whatsapp ? (
                      <p id="tj-wa-err" className="mt-1 text-xs text-crimson">
                        {errors.whatsapp.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tj-catatan"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                  >
                    Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    id="tj-catatan"
                    rows={3}
                    placeholder="Luas, kondisi singkat, atau keterangan lain"
                    {...register("catatan")}
                    className="w-full rounded border border-seafoam/60 bg-canvas p-3.5 text-sm text-petrol"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-petrol-muted">
                  <input
                    type="checkbox"
                    {...register("persetujuan")}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-petrol"
                  />
                  <span>{settings.privacyNotice}</span>
                </label>
                {errors.persetujuan ? (
                  <p className="text-xs text-crimson">
                    {errors.persetujuan.message}
                  </p>
                ) : null}

                {submitState.status === "error" ? (
                  <div
                    role="alert"
                    className="space-y-2 rounded border border-crimson/30 bg-canvas p-4 text-xs text-crimson"
                  >
                    <p>{submitState.message}</p>
                    {submitState.waFallbackUrl ? (
                      <a
                        href={submitState.waFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold text-petrol underline"
                      >
                        Atau kirim langsung melalui WhatsApp
                      </a>
                    ) : null}
                  </div>
                ) : null}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitState.status === "submitting"}
                  className="w-full"
                >
                  {submitState.status === "submitting"
                    ? "Mengirim..."
                    : "Konsultasikan Properti Saya"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
