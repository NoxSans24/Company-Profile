import { useState } from "react";
import { useLoaderData, useOutletContext } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import {
  fetchFaqs,
  submitInquiry,
  type BusinessSettings,
  type FaqItem,
} from "~/lib/wp-api";
import { surveiSchema, type SurveiFormValues } from "~/lib/validation";
import { buildWhatsAppUrl } from "~/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Button } from "~/components/ui/button";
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

export async function loader() {
  const res = await fetchFaqs();
  const faqItems =
    res.data && res.data.items.length > 0 ? res.data.items : DEFAULT_FAQS;
  return { faqItems };
}

export default function KontakFaqPage() {
  const { toast } = useToast();
  const { faqItems } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const [activeCategory, setActiveCategory] = useState("Semua");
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
  ].filter((s) => Boolean(s.url));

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
      const msg = res.error || "Pesan gagal dikirim. Silakan coba lagi.";
      setSubmitState({ status: "error", message: msg });
      toast(msg, "error");
      return;
    }
    setSubmitState({ status: "success", message: res.data.message });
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
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              FAQ & Kontak • Layanan Klien
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-petrol sm:text-4xl">
              Pertanyaan Umum & Hubungi Tim Kami
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-petrol-muted">
              Temukan jawaban seputar alur transaksi, survei, KPR, dan legalitas,
              atau hubungi tim Amanah Selaras Karya secara langsung.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="#faq"
              className="inline-flex min-h-11 items-center rounded border border-seafoam/60 bg-surface px-4 text-xs font-semibold text-petrol transition-colors hover:bg-seafoam-soft"
            >
              Lihat FAQ
            </a>
            <a
              href="#hubungi-kami"
              className="inline-flex min-h-11 items-center rounded bg-petrol px-4 text-xs font-semibold text-white transition-colors hover:bg-petrol-dark"
            >
              Kirim Pesan
            </a>
          </div>
        </div>
      </section>

      {/* Section 1: Kontak & Form Konsultasi */}
      <section
        id="hubungi-kami"
        className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8"
      >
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
                  className="mt-2 block break-all text-sm font-medium text-petrol hover:underline"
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

            {socialLinks.length > 0 ? (
              <div className="rounded-lg border border-seafoam/50 bg-surface p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-crimson">
                  Media Sosial Resmi
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map((s) => (
                    <a
                      key={s.label}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded border border-seafoam/60 bg-canvas px-3 text-xs font-semibold text-petrol hover:bg-seafoam-soft"
                    >
                      <span>{s.label}</span>
                      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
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
                      aria-invalid={Boolean(errors.nama)}
                      aria-describedby={errors.nama ? "kt-nama-err" : undefined}
                      {...register("nama")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                    {errors.nama ? (
                      <p id="kt-nama-err" className="mt-1 text-xs text-crimson">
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
                      aria-invalid={Boolean(errors.whatsapp)}
                      aria-describedby={errors.whatsapp ? "kt-wa-err" : undefined}
                      {...register("whatsapp")}
                      className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
                    />
                    {errors.whatsapp ? (
                      <p id="kt-wa-err" className="mt-1 text-xs text-crimson">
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
      </section>

      {/* Section 2: FAQ Terintegrasi */}
      <section
        id="faq"
        aria-labelledby="heading-faq"
        className="mx-auto mt-16 max-w-6xl border-t border-seafoam/40 px-4 pt-12 sm:px-6 lg:px-8"
      >
        <div className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Pertanyaan Umum (FAQ)
          </p>
          <h2
            id="heading-faq"
            className="mt-2 font-serif text-2xl font-medium text-petrol sm:text-3xl"
          >
            Seputar Alur Transaksi, Survei, Legalitas & KPR
          </h2>

          {/* Category Pills with smooth sliding background */}
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <motion.button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  whileTap={{ scale: 0.96 }}
                  className={`relative min-h-11 rounded px-4 text-xs font-semibold transition-colors duration-300 ${
                    isActive
                      ? "text-white"
                      : "border border-seafoam/60 bg-surface text-petrol hover:bg-seafoam-soft"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="faq-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded bg-petrol"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </motion.button>
              );
            })}
          </div>

          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Accordion
              type="single"
              collapsible
              defaultValue={
                filteredFaqs[0] ? String(filteredFaqs[0].id) : undefined
              }
              className="mt-6 space-y-3"
            >
              {filteredFaqs.map((item) => (
                <AccordionItem key={item.id} value={String(item.id)}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>
    </div>
  );
}