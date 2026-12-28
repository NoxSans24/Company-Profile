import { useState } from "react";
import { useOutletContext } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { submitInquiry, type BusinessSettings } from "~/lib/wp-api";
import { titipJualSchema, type TitipJualFormValues } from "~/lib/validation";
import { buildWhatsAppUrl, propertyTypeLabel } from "~/lib/utils";
import { SlidingTabs } from "~/components/sliding-tabs";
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

const BENEFITS = [
  {
    Icon: Building2,
    title: "Verifikasi & Penyajian Rapi",
    desc: "Tim meninjau spesifikasi, harga penawaran, dan kelengkapan dokumen agar informasi ke calon pembeli tetap akurat.",
  },
  {
    Icon: Users,
    title: "Seleksi Calon Pembeli Serius",
    desc: "Kami membantu menyaring pertanyaan masuk, mendampingi survei lokasi, dan memfasilitasi negosiasi langsung bersama Anda.",
  },
  {
    Icon: ShieldCheck,
    title: "Pemasaran Transparan",
    desc: "Ketentuan kerja sama dan komisi broker disepakati di awal secara terbuka tanpa biaya tersembunyi.",
  },
];

export default function TitipJualPage() {
  const { toast } = useToast();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [submitState, setSubmitState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    message?: string;
    waFallbackUrl?: string | null;
    summary?: {
      nama: string;
      tujuan: string;
      tipe: string;
      lokasi: string;
    };
  }>({ status: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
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

  const currentTujuan = watch("tujuan");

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
      summary: {
        nama: values.nama,
        tujuan: values.tujuan === "sewa" ? "Titip Sewa" : "Titip Jual",
        tipe: propertyTypeLabel(values.tipe),
        lokasi: values.lokasi,
      },
    });
    toast("Pengajuan titip jual/sewa berhasil dikirim.", "success");
    reset();
  };

  return (
    <div className="overflow-x-clip bg-canvas">
      {/* 1. Editorial Hero Header with Curved Mist Backdrop */}
      <section className="pb-6 pt-8 sm:pt-12">
        <div className="mx-auto mb-4 max-w-3xl px-4 text-center sm:px-6">
          <h1 className="text-balance leading-[1.06] text-ask-ink">
            <span className="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[62px]">
              Layanan Pemilik Aset
            </span>
            <span className="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">
              Titip Jual atau Sewa Properti Anda
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted sm:text-[15px]">
            Daftarkan rumah, apartemen, ruko, atau tanah kavling Anda untuk kami
            pasarkan secara profesional dan transparan kepada calon pembeli
            maupun penyewa.
          </p>
        </div>

        <div className="relative w-full">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 sm:h-28"
            style={{
              background:
                "linear-gradient(to bottom, #FFF7F5 0%, rgba(255,247,245,0.72) 30%, rgba(255,247,245,0) 100%)",
            }}
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-px left-0 z-10 h-12 w-full sm:h-16"
            aria-hidden="true"
          >
            <path
              d="M0,0 L1440,0 L1440,22 C1120,76 820,44 720,48 C520,56 260,82 0,24 Z"
              fill="#FFF7F5"
            />
          </svg>

          <div className="relative h-60 w-full overflow-hidden sm:h-72">
            <img
              src="/images/ask-ruko.jpg"
              alt="Layanan titip jual dan pemasaran aset properti PT Amanah Selaras Karya"
              width={1440}
              height={600}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-petrol-dark/40 via-ask-ink/35 to-ask-ink/65"
              aria-hidden="true"
            />
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24"
            style={{
              background:
                "linear-gradient(to top, #FFF7F5 0%, rgba(255,247,245,0.5) 45%, rgba(255,247,245,0) 100%)",
            }}
            aria-hidden="true"
          />
        </div>
      </section>

      {/* 2. Split Cards */}
      <section className="relative z-20 mx-auto -mt-32 max-w-7xl px-4 pb-16 sm:-mt-36 sm:px-6 lg:px-8 lg:pb-24">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Concierge & Benefits Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-7 overflow-hidden rounded-[28px] bg-petrol-dark p-6 text-white shadow-2xl shadow-ask-ink/12 sm:p-8">
              <div>
                <p className="font-editorial text-2xl text-seafoam sm:text-3xl">
                  Pendekatan Amanah
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold leading-snug sm:text-2xl">
                  Mengapa Menitipkan Aset Bersama Kami
                </h2>
              </div>

              <div className="space-y-5">
                {BENEFITS.map(({ Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                      <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-bold text-white">
                        {title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/80">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Honest Principles Strip */}
              <div className="grid grid-cols-1 gap-2.5 border-t border-white/15 pt-6 text-center sm:grid-cols-3 sm:gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 px-2 py-3">
                  <p className="font-display text-sm font-bold sm:text-base">Terbuka</p>
                  <p className="mt-0.5 text-[11px] text-white/80">Skema Komisi</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-2 py-3">
                  <p className="font-display text-sm font-bold sm:text-base">Langsung</p>
                  <p className="mt-0.5 text-[11px] text-white/80">Negosiasi</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-2 py-3">
                  <FileCheck2
                    aria-hidden="true"
                    className="mx-auto h-4 w-4 text-seafoam"
                  />
                  <p className="mt-1 text-[11px] text-white/80">Cek Legalitas</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form / Confirmation Card */}
          <div className="lg:col-span-7">
            {submitState.status === "success" ? (
              <div
                role="status"
                className="space-y-6 rounded-[28px] border border-[#CFE4E2] bg-surface p-7 shadow-2xl shadow-ask-ink/8 sm:p-10 ask-page-enter"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-seafoam-soft text-petrol">
                    <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-petrol">
                      Pengajuan Tersimpan
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-ask-ink sm:text-3xl">
                      Permintaan Titip Properti Berhasil Dikirim
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ask-muted">
                      {submitState.message}
                    </p>
                  </div>
                </div>

                {submitState.summary ? (
                  <dl className="grid grid-cols-1 gap-4 rounded-[20px] border border-[#EAE2DE] bg-canvas p-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-ask-muted">
                        Nama Pemilik
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ask-ink">
                        {submitState.summary.nama}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-ask-muted">
                        Transaksi & Tipe
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ask-ink">
                        {submitState.summary.tujuan} · {submitState.summary.tipe}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-ask-muted">
                        Lokasi Properti
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ask-ink">
                        {submitState.summary.lokasi}
                      </dd>
                    </div>
                  </dl>
                ) : null}

                <div className="flex flex-col gap-3 sm:flex-row">
                  {submitState.waFallbackUrl ? (
                    <a
                      href={submitState.waFallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                      <span>Lanjut ke WhatsApp</span>
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setSubmitState({ status: "idle" })}
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-seafoam-soft px-6 text-xs font-semibold text-petrol-dark hover:bg-seafoam-light ask-press"
                  >
                    Daftarkan Properti Lain
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-6 rounded-[28px] border border-[#EAE2DE] bg-surface p-6 shadow-2xl shadow-ask-ink/8 sm:p-9"
              >
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register("website")}
                />
                <input type="hidden" {...register("tujuan")} />

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EAE7] pb-5">
                  <div>
                    <p className="font-editorial text-2xl leading-none text-petrol">
                      Formulir Resmi
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ask-ink">
                      Data Properti Anda
                    </h2>
                  </div>

                  <SlidingTabs<"jual" | "sewa">
                    ariaLabel="Pilih status titip jual atau sewa"
                    size="sm"
                    value={currentTujuan}
                    onChange={(val) =>
                      setValue("tujuan", val, { shouldValidate: true })
                    }
                    options={[
                      { id: "jual", label: "Titip Jual" },
                      { id: "sewa", label: "Titip Sewa" },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tj-nama"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Nama Pemilik / Kuasa *
                    </label>
                    <input
                      id="tj-nama"
                      type="text"
                      placeholder="Masukkan nama lengkap"
                      aria-invalid={Boolean(errors.nama)}
                      aria-describedby={errors.nama ? "tj-nama-err" : undefined}
                      {...register("nama")}
                      className={`h-11 w-full rounded-full border bg-canvas px-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol ${
                        errors.nama ? "border-crimson" : "border-[#E6DDD9]"
                      }`}
                    />
                    {errors.nama ? (
                      <p id="tj-nama-err" className="mt-1 pl-2 text-xs text-crimson">
                        {errors.nama.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="tj-wa"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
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
                      className={`h-11 w-full rounded-full border bg-canvas px-4 text-sm tabular-nums text-ask-ink placeholder:text-ask-muted focus:border-petrol ${
                        errors.whatsapp ? "border-crimson" : "border-[#E6DDD9]"
                      }`}
                    />
                    {errors.whatsapp ? (
                      <p id="tj-wa-err" className="mt-1 pl-2 text-xs text-crimson">
                        {errors.whatsapp.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="tj-tipe"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Tipe Properti *
                    </label>
                    <select
                      id="tj-tipe"
                      {...register("tipe")}
                      className="h-11 w-full rounded-full border border-[#E6DDD9] bg-canvas px-4 text-sm text-ask-ink focus:border-petrol"
                    >
                      <option value="rumah_secondary">Rumah Secondary</option>
                      <option value="rumah_primary">Rumah Primary</option>
                      <option value="tanah_kavling">Tanah Kavling</option>
                      <option value="ruko">Ruko</option>
                      <option value="apartemen">Apartemen</option>
                      <option value="komersial">Properti Komersial</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tj-lokasi"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Lokasi Properti *
                    </label>
                    <input
                      id="tj-lokasi"
                      type="text"
                      placeholder="Kota, kecamatan, atau kawasan"
                      aria-invalid={Boolean(errors.lokasi)}
                      aria-describedby={errors.lokasi ? "tj-lokasi-err" : undefined}
                      {...register("lokasi")}
                      className={`h-11 w-full rounded-full border bg-canvas px-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol ${
                        errors.lokasi ? "border-crimson" : "border-[#E6DDD9]"
                      }`}
                    />
                    {errors.lokasi ? (
                      <p
                        id="tj-lokasi-err"
                        className="mt-1 pl-2 text-xs text-crimson"
                      >
                        {errors.lokasi.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="tj-catatan"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Spesifikasi, Harga Harapan & Kondisi (Opsional)
                    </label>
                    <textarea
                      id="tj-catatan"
                      rows={4}
                      placeholder="Tuliskan luas tanah/bangunan, legalitas (SHM/HGB), perkiraan harga penawaran, dan keunggulan properti..."
                      {...register("catatan")}
                      className="w-full resize-y rounded-[20px] border border-[#E6DDD9] bg-canvas px-4 py-3.5 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ask-muted">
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
                    className="space-y-2 rounded-2xl border border-crimson/30 bg-[#FFF0EF] p-4 text-xs text-crimson"
                  >
                    <p>{submitState.message}</p>
                    {submitState.waFallbackUrl ? (
                      <a
                        href={submitState.waFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold text-petrol-dark underline"
                      >
                        Atau kirim langsung melalui WhatsApp
                      </a>
                    ) : null}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitState.status === "submitting"}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ask-ink text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark disabled:opacity-60 ask-press"
                >
                  <span>
                    {submitState.status === "submitting"
                      ? "Mengirim..."
                      : `Ajukan Titip ${currentTujuan === "sewa" ? "Sewa" : "Jual"} Properti`}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
