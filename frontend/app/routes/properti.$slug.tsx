import { useState } from "react";
import {
  Link,
  useLoaderData,
  useOutletContext,
  useRevalidator,
} from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import type { Route } from "./+types/properti.$slug";
import {
  fetchPropertyBySlug,
  submitInquiry,
  type BusinessSettings,
} from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import {
  buildWhatsAppUrl,
  formatRupiah,
  propertyTypeLabel,
} from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { ErrorState } from "~/components/ui-states";

export function meta({ data }: Route.MetaArgs) {
  const title = data?.result?.data?.title
    ? `${data.result.data.title} | Amanah Selaras Karya`
    : "Detail Properti | Amanah Selaras Karya";
  return [
    { title },
    {
      name: "description",
      content:
        data?.result?.data?.excerpt ||
        "Informasi lengkap properti dijual dan disewa dari Amanah Selaras Karya.",
    },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const result = await fetchPropertyBySlug(params.slug);
  return { result, slug: params.slug };
}

export default function PropertyDetailPage() {
  const { result, slug } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const revalidator = useRevalidator();
  const [activePhoto, setActivePhoto] = useState(0);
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

  if (result.error || !result.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Properti Tidak Dapat Dimuat"
          message={result.error || "Properti yang Anda cari tidak ditemukan."}
          onRetry={() => revalidator.revalidate()}
        />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link to="/katalog">Kembali ke Katalog</Link>
          </Button>
        </div>
      </div>
    );
  }

  const property = result.data;
  const currentImg = property.gallery[activePhoto] ?? property.gallery[0];
  const waMessage = `Halo Amanah Selaras Karya, saya tertarik dengan properti "${property.title}" (${property.lokasi || slug}). Mohon informasi lebih lanjut dan jadwal survei.`;
  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);
  const waKprUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai proses KPR untuk properti "${property.title}".`
  );

  const onSubmit = async (values: SurveiFormValues) => {
    setSubmitState({ status: "submitting" });
    const res = await submitInquiry({
      jenis: "survei",
      nama: values.nama,
      whatsapp: values.whatsapp,
      catatan: values.catatan,
      propertiSlug: property.slug,
      persetujuan: values.persetujuan,
      website: values.website,
    });

    if (res.error || !res.data?.ok) {
      setSubmitState({
        status: "error",
        message:
          res.error ||
          "Permintaan gagal dikirim. Silakan coba lagi atau hubungi langsung via WhatsApp.",
      });
      return;
    }

    setSubmitState({
      status: "success",
      message: res.data.message,
    });
    reset();
  };

  return (
    <div className="pb-16">
      {/* Breadcrumb & Header */}
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-petrol-muted">
            <Link to="/" className="hover:underline">
              Beranda
            </Link>{" "}
            /{" "}
            <Link to="/katalog" className="hover:underline">
              Katalog
            </Link>{" "}
            / <span className="font-semibold text-petrol">{property.title}</span>
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded bg-seafoam-soft px-2.5 py-1 text-xs font-semibold uppercase text-petrol">
                  {property.tujuan === "sewa" ? "Disewa" : "Dijual"}
                </span>
                {property.tipe ? (
                  <span className="rounded bg-petrol px-2.5 py-1 text-xs font-semibold text-white">
                    {propertyTypeLabel(property.tipe)}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-3 font-serif text-3xl font-medium text-petrol sm:text-4xl">
                {property.title}
              </h1>
              {property.lokasi ? (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-petrol-muted">
                  <MapPin aria-hidden="true" className="h-4 w-4 text-crimson" />
                  <span>{property.lokasi}</span>
                </p>
              ) : null}
            </div>

            <div className="md:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
                Harga Penawaran
              </p>
              <p className="font-serif text-3xl font-semibold text-crimson">
                {formatRupiah(property.harga)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Body */}
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 Cols */}
          <div className="space-y-8 lg:col-span-8">
            {/* Gallery */}
            <div className="space-y-3">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-seafoam/50 bg-seafoam-soft">
                {currentImg ? (
                  <img
                    src={currentImg.url}
                    alt={currentImg.alt}
                    width={currentImg.width || 1200}
                    height={currentImg.height || 750}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-petrol-muted">
                    <Building2 aria-hidden="true" className="h-10 w-10" />
                    <span className="text-sm">Foto properti belum tersedia</span>
                  </div>
                )}
              </div>

              {property.gallery.length > 1 ? (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {property.gallery.map((img, idx) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setActivePhoto(idx)}
                      aria-label={`Lihat foto ${idx + 1}`}
                      className={`aspect-[4/3] overflow-hidden rounded border-2 ${
                        idx === activePhoto
                          ? "border-crimson"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        width={240}
                        height={180}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Specifications (only render available fields) */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {property.luasBangunan ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Luas Bangunan
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.luasBangunan} m²
                  </p>
                </div>
              ) : null}
              {property.luasTanah ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Luas Tanah
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.luasTanah} m²
                  </p>
                </div>
              ) : null}
              {property.kamarTidur ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Kamar Tidur
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.kamarTidur}
                  </p>
                </div>
              ) : null}
              {property.garasi ? (
                <div className="rounded-lg border border-seafoam/50 bg-surface p-4">
                  <p className="text-xs font-semibold uppercase text-petrol-muted">
                    Garasi
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-petrol">
                    {property.garasi}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Description & Condition */}
            <section className="rounded-lg border border-seafoam/50 bg-surface p-6">
              <h2 className="font-serif text-2xl font-medium text-petrol">
                Deskripsi & Kondisi Properti
              </h2>
              {property.description ? (
                <div
                  className="prose prose-sm mt-3 max-w-none text-petrol-muted"
                  dangerouslySetInnerHTML={{ __html: property.description }}
                />
              ) : (
                <p className="mt-3 text-sm text-petrol-muted">
                  Deskripsi detail belum ditambahkan. Hubungi agen untuk
                  informasi lengkap.
                </p>
              )}

              {property.kondisi ? (
                <div className="mt-5 rounded bg-canvas p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-petrol">
                    Catatan Kondisi Fisik
                  </h3>
                  <p className="mt-1 text-sm text-petrol-muted">
                    {property.kondisi}
                  </p>
                </div>
              ) : null}

              {property.legalitasTerverifikasi ? (
                <div className="mt-4 flex items-center gap-2 rounded bg-seafoam-soft p-4 text-sm text-petrol">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-petrol" />
                  <span>
                    <strong>Status Legalitas Terverifikasi:</strong>{" "}
                    {property.legalitasTerverifikasi}
                  </span>
                </div>
              ) : null}

              {property.fasilitas.length > 0 ? (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-petrol-muted">
                    Fasilitas Properti
                  </h3>
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {property.fasilitas.map((f) => (
                      <li
                        key={f}
                        className="rounded border border-seafoam/40 bg-canvas px-3.5 py-2.5 text-sm text-petrol"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            {/* Nearby Facilities & Map (conditional only when data exists) */}
            {property.fasilitasSekitar.length > 0 || property.petaEmbedUrl ? (
              <section className="rounded-lg border border-seafoam/50 bg-surface p-6">
                <h2 className="font-serif text-2xl font-medium text-petrol">
                  Fasilitas Sekitar & Lokasi Peta
                </h2>
                {property.fasilitasSekitar.length > 0 ? (
                  <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {property.fasilitasSekitar.map((item) => (
                      <li
                        key={item}
                        className="rounded bg-canvas px-3.5 py-2.5 text-sm text-petrol"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {property.petaEmbedUrl ? (
                  <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-lg border border-seafoam/40">
                    <iframe
                      title={`Peta lokasi ${property.title}`}
                      src={property.petaEmbedUrl}
                      width={800}
                      height={450}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-full w-full border-0"
                    />
                  </div>
                ) : null}
              </section>
            ) : null}

            {/* CTA Konsultasi KPR (No interactive calculator per scope) */}
            <section className="rounded-lg border border-seafoam/50 bg-seafoam-soft p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
                Bantuan Pembiayaan
              </p>
              <h2 className="mt-1 font-serif text-xl font-medium text-petrol">
                Butuh informasi proses KPR untuk properti ini?
              </h2>
              <p className="mt-2 text-sm text-petrol-muted">
                Tim Amanah Selaras Karya dapat membantu menjelaskan dokumen awal
                dan langkah pengajuan KPR sesuai ketentuan bank. Persetujuan KPR
                sepenuhnya mengikuti penilaian pihak bank.
              </p>
              <div className="mt-4">
                {waKprUrl ? (
                  <Button asChild variant="secondary">
                    <a
                      href={waKprUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Konsultasi KPR via WhatsApp
                    </a>
                  </Button>
                ) : (
                  <Button asChild variant="secondary">
                    <Link to="/kontak">Konsultasi KPR dengan Agen</Link>
                  </Button>
                )}
              </div>
            </section>
          </div>

          {/* Right 4 Cols: WhatsApp + Survey Form */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4 rounded-lg border border-seafoam/50 bg-surface p-6">
              <h2 className="font-serif text-xl font-medium text-petrol">
                Hubungi Agen & Jadwalkan Survei
              </h2>
              <p className="text-xs leading-relaxed text-petrol-muted">
                Tanyakan detail unit atau jadwalkan survei lokasi bersama tim
                Amanah Selaras Karya.
              </p>

              {waUrl ? (
                <Button asChild variant="primary" className="w-full">
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    Hubungi Agen via WhatsApp
                  </a>
                </Button>
              ) : null}

              <div className="border-t border-seafoam/40 pt-4">
                <h3 className="text-sm font-semibold text-petrol">
                  Formulir Jadwal Survei
                </h3>

                {submitState.status === "success" ? (
                  <div
                    role="status"
                    className="mt-3 rounded border border-seafoam bg-seafoam-soft p-4 text-sm text-petrol"
                  >
                    <p className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                      Permintaan Terkirim
                    </p>
                    <p className="mt-1 text-xs text-petrol-muted">
                      {submitState.message}
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="mt-3 space-y-3"
                  >
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                      {...register("website")}
                    />

                    <div>
                      <label
                        htmlFor="survei-nama"
                        className="mb-1 block text-xs font-semibold text-petrol-muted"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="survei-nama"
                        type="text"
                        {...register("nama")}
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                      />
                      {errors.nama ? (
                        <p className="mt-1 text-xs text-crimson">
                          {errors.nama.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="survei-wa"
                        className="mb-1 block text-xs font-semibold text-petrol-muted"
                      >
                        Nomor WhatsApp *
                      </label>
                      <input
                        id="survei-wa"
                        type="tel"
                        placeholder="0812xxxxxxxx"
                        {...register("whatsapp")}
                        className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
                      />
                      {errors.whatsapp ? (
                        <p className="mt-1 text-xs text-crimson">
                          {errors.whatsapp.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="survei-catatan"
                        className="mb-1 block text-xs font-semibold text-petrol-muted"
                      >
                        Rencana Hari / Catatan (Opsional)
                      </label>
                      <textarea
                        id="survei-catatan"
                        rows={3}
                        {...register("catatan")}
                        className="w-full rounded border border-seafoam/60 bg-canvas p-3 text-sm text-petrol"
                      />
                    </div>

                    <label className="flex items-start gap-2 text-xs text-petrol-muted">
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
                      variant={waUrl ? "secondary" : "primary"}
                      disabled={submitState.status === "submitting"}
                      className="w-full"
                    >
                      {submitState.status === "submitting"
                        ? "Mengirim..."
                        : "Jadwalkan Survei Lokasi"}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
