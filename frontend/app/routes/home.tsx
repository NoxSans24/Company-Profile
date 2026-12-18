import {
  Form,
  Link,
  useLoaderData,
  useNavigation,
  useOutletContext,
  useRevalidator,
} from "react-router";
import { Search, ShieldCheck, Landmark, Eye, Clock } from "lucide-react";
import { motion } from "motion/react";
import type { Route } from "./+types/home";
import { fetchProperties, type BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Reveal } from "~/components/ui/reveal";
import { PropertyCard } from "~/components/property-card";
import {
  EmptyState,
  ErrorState,
  PropertyGridSkeleton,
} from "~/components/ui-states";

export function meta() {
  return [
    { title: "Amanah Selaras Karya | Broker & Jasa Properti Terpercaya" },
    {
      name: "description",
      content:
        "Jasa jual, beli, sewa, dan perantara properti untuk rumah, tanah kavling, ruko, apartemen, dan properti komersial dengan transaksi transparan.",
    },
  ];
}

export async function loader() {
  const result = await fetchProperties({ per_page: "6", sort: "terbaru" });
  return { result };
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Pendampingan Legalitas",
    desc: "Bantuan koordinasi pengurusan SHM, AJB, dan balik nama sesuai ketentuan yang berlaku.",
    featured: true,
  },
  {
    icon: Landmark,
    title: "Bantuan Proses KPR",
    desc: "Pendampingan konsultasi dan pemberkasan KPR sesuai syarat bank rekanan.",
    featured: false,
  },
  {
    icon: Eye,
    title: "Informasi Transparan",
    desc: "Kondisi fisik properti dan ketentuan biaya disampaikan secara jujur sejak awal.",
    featured: false,
  },
  {
    icon: Clock,
    title: "Respons Cepat Survei",
    desc: "Penjadwalan survei lokasi dan fasilitasi negosiasi langsung dengan pemilik.",
    featured: false,
  },
];

export default function HomePage() {
  const { result } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const navigation = useNavigation();
  const revalidator = useRevalidator();

  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );
  const heroEyebrow =
    settings.siteContent?.heroEyebrow?.trim() ||
    "Amanah Selaras Karya • Broker Properti";
  const heroHeadline =
    settings.siteContent?.heroHeadline?.trim() ||
    "Temukan properti tepat dengan transaksi amanah";
  const heroSubtitle =
    settings.siteContent?.heroSubtitle?.trim() ||
    "Layanan jual, beli, sewa, dan perantara rumah tinggal, tanah kavling, ruko, apartemen, hingga properti komersial untuk keluarga maupun pelaku usaha.";

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-xl bg-petrol px-6 py-12 text-canvas sm:px-10 lg:px-14 lg:py-20">
          <img
            src="/images/hero-villa.jpg"
            alt="Ilustrasi hunian properti Amanah Selaras Karya"
            width={512}
            height={382}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#132E38]/90 via-[#132E38]/65 to-[#132E38]/20"
          />
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-0.5 w-6 bg-crimson"
              />
              <p className="text-xs font-semibold uppercase tracking-widest text-seafoam-light">
                {heroEyebrow}
              </p>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-4 font-serif text-3xl font-medium leading-tight text-white sm:text-4xl lg:text-5xl"
            >
              {heroHeadline}
            </motion.h1>

            <p className="mt-4 text-sm leading-relaxed text-seafoam-light sm:text-base">
              {heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="primary" size="lg">
                <Link to="/katalog">Cari Properti</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/70 bg-surface text-petrol hover:bg-seafoam-soft"
              >
                <Link to="/titip-jual">Titip Jual / Sewa Properti</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Search Bar */}
        <Form
          action="/katalog"
          method="get"
          aria-label="Pencarian cepat properti"
          className="relative z-10 mx-auto -mt-8 max-w-5xl rounded-lg border border-seafoam/60 bg-surface p-4 shadow-md sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div>
              <label
                htmlFor="home-lokasi"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
              >
                Lokasi
              </label>
              <input
                id="home-lokasi"
                name="lokasi"
                type="text"
                placeholder="Kota atau kawasan"
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol placeholder:text-petrol-muted/80"
              />
            </div>

            <div>
              <label
                htmlFor="home-tipe"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
              >
                Tipe Properti
              </label>
              <select
                id="home-tipe"
                name="tipe"
                defaultValue=""
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
              >
                <option value="">Semua tipe</option>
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
                htmlFor="home-harga"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-petrol-muted"
              >
                Harga Maksimal
              </label>
              <select
                id="home-harga"
                name="max_harga"
                defaultValue=""
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3 text-sm text-petrol"
              >
                <option value="">Semua rentang harga</option>
                <option value="1000000000">Sampai Rp 1 M</option>
                <option value="2500000000">Sampai Rp 2,5 M</option>
                <option value="5000000000">Sampai Rp 5 M</option>
                <option value="10000000000">Sampai Rp 10 M</option>
              </select>
            </div>

            <Button type="submit" variant="secondary" className="w-full">
              <Search aria-hidden="true" className="h-4 w-4" />
              Cari Properti
            </Button>
          </div>
        </Form>
      </section>

      {/* Keunggulan Layanan */}
      <section
        aria-labelledby="heading-keunggulan"
        className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Keunggulan Layanan
          </p>
          <h2
            id="heading-keunggulan"
            className="mt-1 font-serif text-2xl font-medium text-petrol sm:text-3xl"
          >
            Pendampingan transaksi yang jelas dari awal hingga tuntas
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div
                  className={
                    item.featured
                      ? "h-full rounded-lg bg-petrol p-6 text-canvas transition-transform duration-200 hover:-translate-y-0.5"
                      : "h-full rounded-lg border border-seafoam/50 bg-surface p-6 text-petrol transition-transform duration-200 hover:-translate-y-0.5"
                  }
                >
                  <Icon
                    aria-hidden="true"
                    className={
                      item.featured
                        ? "h-5 w-5 text-seafoam-light"
                        : "h-5 w-5 text-crimson"
                    }
                  />
                  <h3
                    className={
                      item.featured
                        ? "mt-3 text-sm font-semibold text-white"
                        : "mt-3 text-sm font-semibold text-petrol"
                    }
                  >
                    {item.title}
                  </h3>
                  <p
                    className={
                      item.featured
                        ? "mt-1.5 text-xs leading-relaxed text-seafoam-light"
                        : "mt-1.5 text-xs leading-relaxed text-petrol-muted"
                    }
                  >
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Listing Unggulan / Terbaru */}
      <section
        aria-labelledby="heading-listing"
        className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              Katalog Terbaru
            </p>
            <h2
              id="heading-listing"
              className="mt-1 font-serif text-2xl font-medium text-petrol sm:text-3xl"
            >
              Properti Unggulan & Terbaru
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/katalog">Lihat Semua Katalog</Link>
          </Button>
        </div>

        {isLoading ? (
          <PropertyGridSkeleton count={4} />
        ) : result.error ? (
          <ErrorState
            title="Daftar Properti Belum Dapat Dimuat"
            message={result.error}
            onRetry={() => revalidator.revalidate()}
          />
        ) : !result.data || result.data.items.length === 0 ? (
          <EmptyState
            title="Belum Ada Properti yang Ditayangkan"
            description="Listing properti yang telah diverifikasi tim Amanah Selaras Karya akan tampil di sini segera setelah dipublikasikan melalui WordPress CMS."
            actionLabel="Hubungi Tim Kami"
            onAction={() => {
              window.location.href = "/kontak";
            }}
          />
        ) : (
          <div className="space-y-4">
            {result.data.isDummy ? (
              <p
                role="note"
                className="rounded border border-seafoam/60 bg-seafoam-soft px-4 py-2.5 text-xs text-petrol"
              >
                <strong>Mode Pratinjau:</strong> Menampilkan data contoh
                sementara. Listing asli dari WordPress CMS akan menggantikan
                data ini secara otomatis begitu dipublikasikan.
              </p>
            ) : null}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {result.data.items.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.04}>
                  <PropertyCard property={item} />
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* CTA Konsultasi & Titip Properti */}
      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-xl bg-petrol p-8 text-canvas md:flex-row md:items-center lg:p-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-seafoam-light">
              Konsultasi & Pemasaran Aset
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-white sm:text-3xl">
              Ingin menjadwalkan survei atau menitipkan properti Anda?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-seafoam-light">
              Sampaikan kebutuhan pencarian properti atau detail aset yang ingin
              dijual/disewakan kepada tim Amanah Selaras Karya.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {waUrl ? (
              <Button asChild variant="primary" size="lg">
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  Hubungi via WhatsApp
                </a>
              </Button>
            ) : (
              <Button asChild variant="primary" size="lg">
                <Link to="/kontak">Hubungi Tim Kami</Link>
              </Button>
            )}
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/70 bg-surface text-petrol hover:bg-seafoam-soft"
            >
              <Link to="/titip-jual">Titip Jual / Sewa</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
