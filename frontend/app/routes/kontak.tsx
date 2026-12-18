import { useState } from "react";
import { useOutletContext } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { submitInquiry, type BusinessSettings } from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import { buildWhatsAppUrl } from "~/lib/utils";
import { Button } from "~/components/ui/button";

export function meta() {
  return [
    { title: "Kontak Kami | Amanah Selaras Karya" },
    {
      name: "description",
      content:
        "Hubungi tim Amanah Selaras Karya untuk konsultasi properti, jadwal survei lokasi, atau titip jual/sewa properti.",
    },
  ];
}

export default function KontakPage() {
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [submitState, setSubmitState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    message?: string;
  }>({ status: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SurveiFormValues>({
    resolver: zodResolver(surveiSchema),
    defaultValues: { nama: "", whatsapp: "", catatan: "", website: "" },
  });

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  const onSubmit = async (values: SurveiFormValues) => {
    setSubmitState({ status: "submitting" });
    const res = await submitInquiry({
      jenis: "kontak",
      nama: values.nama,
      whatsapp: values.whatsapp,
      catatan: values.catatan,
      persetujuan: values.persetujuan,
      website: values.website,
    });
    if (res.error || !res.data?.ok) {
      setSubmitState({
        status: "error",
        message: res.error || "Pesan gagal dikirim. Silakan coba lagi.",
      });
      return;
    }
    setSubmitState({ status: "success", message: res.data.message });
    reset();
  };

  return (
    <div className="pb-16">
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Kontak & Layanan Klien
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-petrol sm:text-4xl">
            Hubungi Tim Amanah Selaras Karya
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-petrol-muted">
            Sampaikan pertanyaan seputar katalog properti, jadwal survei lokasi,
            konsultasi KPR, atau titip jual/sewa properti Anda.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Info */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-crimson">
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                WhatsApp Resmi
              </p>
              {waUrl ? (
                <div className="mt-2 space-y-3">
                  <p className="font-serif text-lg font-semibold text-petrol">
                    +{settings.whatsappNumber}
                  </p>
                  <Button asChild variant="primary" size="sm">
                    <a href={waUrl} target="_blank" rel="noopener noreferrer">
                      Chat via WhatsApp
                    </a>
                  </Button>
                </div>
              ) : (
                <p className="mt-2 text-sm text-petrol-muted">
                  Nomor WhatsApp resmi akan tampil setelah dikonfigurasi melalui
                  pengaturan WordPress CMS.
                </p>
              )}
            </div>

            {settings.email ? (
              <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-crimson">
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  Email Resmi
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2 block text-sm font-medium text-petrol hover:underline"
                >
                  {settings.email}
                </a>
              </div>
            ) : null}

            {settings.address ? (
              <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-crimson">
                  <MapPin aria-hidden="true" className="h-4 w-4" />
                  Alamat Kantor
                </p>
                <p className="mt-2 text-sm leading-relaxed text-petrol">
                  {settings.address}
                </p>
              </div>
            ) : null}

            {settings.officeHours ? (
              <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-crimson">
                  <Clock aria-hidden="true" className="h-4 w-4" />
                  Jam Operasional
                </p>
                <p className="mt-2 text-sm text-petrol">
                  {settings.officeHours}
                </p>
              </div>
            ) : null}
          </div>

          {/* Right Form */}
          <div className="rounded-lg border border-seafoam/50 bg-surface p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-petrol">
              Kirim Pesan atau Jadwalkan Survei
            </h2>

            {submitState.status === "success" ? (
              <div
                role="status"
                className="mt-6 rounded-lg border border-seafoam bg-seafoam-soft p-6 text-petrol"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                  Pesan Terkirim
                </p>
                <p className="mt-2 text-sm text-petrol-muted">
                  {submitState.message}
                </p>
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
                      htmlFor="kt-nama"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="kt-nama"
                      type="text"
                      {...register("nama")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                    {errors.nama ? (
                      <p className="mt-1 text-xs text-crimson">
                        {errors.nama.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="kt-wa"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="kt-wa"
                      type="tel"
                      placeholder="0812xxxxxxxx"
                      {...register("whatsapp")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                    {errors.whatsapp ? (
                      <p className="mt-1 text-xs text-crimson">
                        {errors.whatsapp.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="kt-catatan"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
                  >
                    Pesan / Kebutuhan Properti
                  </label>
                  <textarea
                    id="kt-catatan"
                    rows={4}
                    placeholder="Ceritakan lokasi, tipe properti, atau jadwal survei yang diinginkan"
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
                  <p role="alert" className="text-xs text-crimson">
                    {submitState.message}
                  </p>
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
                    : "Kirim Pesan Konsultasi"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
