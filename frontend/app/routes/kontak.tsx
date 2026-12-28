import { useState } from "react";
import { useLoaderData, useOutletContext } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { isDemoMode } from "~/lib/demo-mode";
import {
  fetchFaqs,
  getWpBaseUrl,
  submitInquiry,
  type BusinessSettings,
  type FaqItem,
} from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import { buildWhatsAppUrl, safeJsonLd } from "~/lib/utils";
import { SlidingTabs } from "~/components/sliding-tabs";
import { useToast } from "~/components/ui/toast";

export function meta() {
  const title = "FAQ & Kontak | Amanah Selaras Karya";
  const desc =
    "Pertanyaan umum seputar alur transaksi, survei, legalitas, KPR, serta saluran kontak resmi Amanah Selaras Karya.";
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 1,
    category: "Alur Transaksi",
    question:
      "Bagaimana alur pembelian atau penyewaan properti melalui Amanah Selaras Karya?",
    answer:
      "Anda dapat memilih unit dari katalog atau menyampaikan kebutuhan kepada tim kami. Selanjutnya kami menjadwalkan survei lokasi, memfasilitasi negosiasi langsung dengan pemilik, serta mendampingi koordinasi dokumen transaksi dan legalitas sesuai ketentuan yang berlaku.",
  },
  {
    id: 2,
    category: "Legalitas & KPR",
    question:
      "Apakah Amanah Selaras Karya membantu koordinasi legalitas dan proses KPR?",
    answer:
      "Ya. Tim kami membantu pendampingan koordinasi dokumen legalitas (SHM, AJB, balik nama) dan proses pemberkasan KPR. Keputusan persetujuan KPR serta penerbitan dokumen legal tetap mengikuti ketentuan bank dan instansi terkait.",
  },
  {
    id: 3,
    category: "Alur Transaksi",
    question: "Apakah ada biaya tersembunyi dalam proses transaksi?",
    answer:
      "Tidak. Ketentuan biaya, pajak transaksi, serta komisi jasa broker disampaikan secara terbuka di awal sebelum Anda mengambil keputusan.",
  },
  {
    id: 4,
    category: "Titip Jual",
    question:
      "Bagaimana cara menitipkan properti untuk dijual atau disewakan?",
    answer:
      "Anda dapat mengisi formulir singkat di halaman Titip Jual / Sewa atau menghubungi tim kami via WhatsApp. Tim akan menindaklanjuti untuk verifikasi data unit dan kesepakatan pemasaran.",
  },
];

const QUICK_TOPICS = [
  "Konsultasi Beli Properti",
  "Jadwal Survei Lokasi",
  "Sewa Properti / Komersial",
  "Bantuan Proses KPR & Legalitas",
  "Titip Jual / Pemasaran Aset",
];

export async function loader() {
  const res = await fetchFaqs();
  const faqItems =
    res.data && res.data.items.length > 0
      ? res.data.items
      : !res.error && !isDemoMode()
        ? DEFAULT_FAQS
        : [];
  return { faqItems };
}

export default function KontakFaqPage() {
  const { toast } = useToast();
  const { faqItems } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [selectedTopic, setSelectedTopic] = useState(QUICK_TOPICS[0]);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [openFaqId, setOpenFaqId] = useState<number>(faqItems[0]?.id ?? 0);
  const [submitState, setSubmitState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    message?: string;
    waLink?: string | null;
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

  const categories = [
    "Semua",
    ...Array.from(
      new Set(faqItems.map((item) => item.category || "Umum").filter(Boolean))
    ),
  ];

  const filteredFaqs =
    activeCategory === "Semua"
      ? faqItems
      : faqItems.filter((item) => (item.category || "Umum") === activeCategory);

  const socialLinks = [
    { label: "Instagram", url: settings.instagramUrl },
    { label: "Facebook", url: settings.facebookUrl },
    { label: "YouTube / TikTok", url: settings.youtubeUrl },
  ].filter((s): s is { label: string; url: string } => Boolean(s.url));

  const onSubmit = async (values: SurveiFormValues) => {
    setSubmitState({ status: "submitting" });
    const fullNote = values.catatan?.trim()
      ? `[${selectedTopic}] ${values.catatan.trim()}`
      : `[${selectedTopic}]`;
    const compiledWa = buildWhatsAppUrl(
      settings.whatsappNumber,
      `Halo Amanah Selaras Karya, saya ${values.nama} (${values.whatsapp}). Keperluan: ${selectedTopic}.${values.catatan?.trim() ? ` Pesan: ${values.catatan.trim()}` : ""}`
    );

    const res = await submitInquiry({
      jenis: "kontak",
      nama: values.nama,
      whatsapp: values.whatsapp,
      catatan: fullNote,
      persetujuan: values.persetujuan,
      website: values.website,
    });
    if (res.error || !res.data?.ok) {
      const msg = res.error || "Pesan gagal dikirim. Silakan coba lagi.";
      setSubmitState({ status: "error", message: msg, waLink: compiledWa });
      toast(msg, "error");
      return;
    }
    setSubmitState({
      status: "success",
      message: res.data.message,
      waLink: compiledWa,
    });
    toast("Pesan konsultasi berhasil dikirim.", "success");
    reset();
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="overflow-x-clip bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />

      {/* 1. Centered Editorial Hero with Soft Mist Backdrop */}
      <section className="pb-6 pt-8 sm:pt-12">
        <div className="mx-auto mb-4 max-w-3xl px-4 text-center sm:px-6">
          <h1 className="text-balance leading-[1.06] text-ask-ink">
            <span className="mb-1 block font-editorial text-4xl text-petrol sm:text-5xl lg:text-[62px]">
              Mari Berdiskusi
            </span>
            <span className="block font-display text-2xl font-semibold tracking-tight sm:text-4xl">
              Kontak Resmi & Pertanyaan Umum
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted sm:text-[15px]">
            Tim kami siap merespon pertanyaan ketersediaan unit, survei lokasi,
            pendampingan KPR/legalitas, serta pemasaran aset properti Anda.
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
              src="/images/ask-apartment.jpg"
              alt="Ruang konsultasi klien PT Amanah Selaras Karya"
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

      {/* 2. Floating Contact Cards */}
      <section
        id="hubungi-kami"
        className="relative z-20 mx-auto -mt-32 max-w-7xl px-4 pb-16 sm:-mt-36 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Concierge Info Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-6 overflow-hidden rounded-[28px] bg-petrol-dark p-6 text-white shadow-2xl shadow-ask-ink/12 sm:p-8">
              <div>
                <p className="font-editorial text-2xl text-seafoam sm:text-3xl">
                  Kontak Resmi
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold sm:text-2xl">
                  Terhubung dengan Penasihat Kami
                </h2>
              </div>

              <div className="divide-y divide-white/15">
                <div className="flex items-start gap-3.5 pb-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white shadow-sm">
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-semibold text-white/75">
                      WhatsApp Layanan Klien
                    </h3>
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex min-h-11 items-center text-sm font-bold tabular-nums text-white hover:text-seafoam"
                      >
                        +{settings.whatsappNumber}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-xs text-white/75">
                        Nomor WhatsApp akan tampil setelah diatur di WordPress
                        CMS.
                      </p>
                    )}
                  </div>
                </div>

                {settings.email ? (
                  <div className="flex items-start gap-3.5 py-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                      <Mail aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xs font-semibold text-white/75">
                        Email Resmi
                      </h3>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-0.5 inline-flex min-h-11 items-center break-all text-sm font-medium text-white hover:text-seafoam"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                ) : null}

                {settings.address ? (
                  <div className="flex items-start gap-3.5 py-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                      <MapPin aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-semibold text-white/75">
                        Alamat Kantor
                      </h3>
                      <p className="mt-0.5 text-sm font-medium leading-relaxed text-white">
                        {settings.address}
                      </p>
                    </div>
                  </div>
                ) : null}

                {settings.officeHours ? (
                  <div className="flex items-start gap-3.5 pt-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-seafoam">
                      <Clock aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-xs font-semibold text-white/75">
                        Jam Operasional
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-white">
                        {settings.officeHours}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              {socialLinks.length > 0 ? (
                <div className="border-t border-white/15 pt-4">
                  <p className="mb-2.5 text-xs font-semibold text-seafoam">
                    Media Sosial Resmi
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((s) => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-xs font-semibold text-white hover:bg-white/22"
                      >
                        <span>{s.label}</span>
                        <ExternalLink aria-hidden="true" className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <a
              href="#faq"
              className="flex items-center justify-between gap-4 rounded-[24px] border border-[#CFE4E2] bg-seafoam-soft p-5 text-ask-ink transition-colors hover:border-petrol ask-press"
            >
              <div>
                <p className="text-xs font-semibold text-petrol">
                  Butuh Jawaban Cepat?
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-ask-ink">
                  Lihat Pertanyaan Umum (FAQ) di Bawah
                </p>
              </div>
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-petrol"
              />
            </a>
          </div>

          {/* Right Consultation Form Card */}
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
                    <p className="font-editorial text-2xl leading-none text-petrol">
                      Pesan Terkirim
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ask-ink sm:text-3xl">
                      Terima Kasih Telah Menghubungi Kami
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ask-muted">
                      {submitState.message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  {submitState.waLink ? (
                    <a
                      href={submitState.waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                      <span>Lanjutkan via WhatsApp</span>
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setSubmitState({ status: "idle" })}
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-seafoam-soft px-6 text-xs font-semibold text-petrol-dark hover:bg-seafoam-light ask-press"
                  >
                    Kirim Pesan Lain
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

                <div className="border-b border-[#F0EAE7] pb-5">
                  <p className="font-editorial text-2xl leading-none text-petrol">
                    Respon Cepat & Ramah
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-ask-ink">
                    Formulir Konsultasi Cepat
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="kt-nama"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="kt-nama"
                      type="text"
                      placeholder="Nama Anda"
                      aria-invalid={Boolean(errors.nama)}
                      aria-describedby={errors.nama ? "kt-nama-err" : undefined}
                      {...register("nama")}
                      className={`h-11 w-full rounded-full border bg-canvas px-4 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol ${
                        errors.nama ? "border-crimson" : "border-[#E6DDD9]"
                      }`}
                    />
                    {errors.nama ? (
                      <p id="kt-nama-err" className="mt-1 pl-2 text-xs text-crimson">
                        {errors.nama.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="kt-wa"
                      className="mb-1.5 block text-xs font-semibold text-ask-ink"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="kt-wa"
                      type="tel"
                      placeholder="0812xxxxxxxx"
                      aria-invalid={Boolean(errors.whatsapp)}
                      aria-describedby={errors.whatsapp ? "kt-wa-err" : undefined}
                      {...register("whatsapp")}
                      className={`h-11 w-full rounded-full border bg-canvas px-4 text-sm tabular-nums text-ask-ink placeholder:text-ask-muted focus:border-petrol ${
                        errors.whatsapp ? "border-crimson" : "border-[#E6DDD9]"
                      }`}
                    />
                    {errors.whatsapp ? (
                      <p id="kt-wa-err" className="mt-1 pl-2 text-xs text-crimson">
                        {errors.whatsapp.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-ask-ink">
                    Pilih Keperluan
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_TOPICS.map((item) => {
                      const active = selectedTopic === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedTopic(item)}
                          className={`min-h-10 rounded-full border px-4 text-xs font-semibold transition-all duration-200 ask-press ${
                            active
                              ? "border-petrol bg-petrol text-white shadow-xs"
                              : "border-ask-border bg-canvas text-[#425A63] hover:border-seafoam"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="kt-catatan"
                    className="mb-1.5 block text-xs font-semibold text-ask-ink"
                  >
                    Pesan / Kriteria Properti
                  </label>
                  <textarea
                    id="kt-catatan"
                    rows={4}
                    placeholder="Ceritakan lokasi yang diinginkan, kisaran anggaran, atau pertanyaan Anda..."
                    {...register("catatan")}
                    className="w-full resize-y rounded-[20px] border border-[#E6DDD9] bg-canvas px-4 py-3.5 text-sm text-ask-ink placeholder:text-ask-muted focus:border-petrol"
                  />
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
                    className="space-y-1.5 rounded-2xl border border-crimson/30 bg-[#FFF0EF] p-4 text-xs text-crimson"
                  >
                    <p>{submitState.message}</p>
                    {submitState.waLink ? (
                      <a
                        href={submitState.waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold text-petrol-dark underline"
                      >
                        Atau hubungi langsung melalui WhatsApp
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
                      : "Kirim Pesan Konsultasi"}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 3. Integrated FAQ Section */}
      <section
        id="faq"
        aria-labelledby="heading-faq"
        className="mx-auto max-w-7xl scroll-mt-20 border-t border-ask-border px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="flex flex-col gap-5">
          <div>
            <p className="font-editorial text-3xl text-petrol sm:text-4xl">
              Pertanyaan Umum (FAQ)
            </p>
            <h2
              id="heading-faq"
              className="mt-1 font-display text-2xl font-bold text-ask-ink sm:text-3xl"
            >
              Seputar Alur Transaksi, Survei, Legalitas & KPR
            </h2>
          </div>

          <div className="no-scrollbar min-w-0 max-w-full overflow-x-auto pb-1">
            <SlidingTabs<string>
              ariaLabel="Filter topik FAQ"
              size="sm"
              value={activeCategory}
              onChange={(cat) => {
                setActiveCategory(cat);
                const first =
                  cat === "Semua"
                    ? faqItems[0]
                    : faqItems.find((f) => (f.category || "Umum") === cat);
                if (first) setOpenFaqId(first.id);
              }}
              options={categories.map((cat) => ({ id: cat, label: cat }))}
            />
          </div>
        </div>

        <div
          key={activeCategory}
          className="mt-8 divide-y divide-ask-border rounded-[26px] border border-[#EAE2DE] bg-surface px-5 sm:px-8 ask-fade-in"
        >
          {filteredFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? 0 : faq.id)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div>
                    {faq.category ? (
                      <p className="mb-1 text-xs font-semibold text-petrol">
                        {faq.category}
                      </p>
                    ) : null}
                    <h3 className="font-display text-base font-bold text-ask-ink transition-colors group-hover:text-petrol sm:text-lg">
                      {faq.question}
                    </h3>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-ask-muted transition-transform duration-250 ${
                      isOpen ? "rotate-180 text-petrol" : ""
                    }`}
                  />
                </button>
                <div className="ask-accordion-panel" data-open={isOpen}>
                  <div className="ask-accordion-inner">
                    <p className="pb-5 pr-8 text-sm leading-relaxed text-[#425A63]">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
