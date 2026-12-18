import { Link, useOutletContext } from "react-router";
import type { BusinessSettings } from "~/lib/wp-api";
import { Button } from "~/components/ui/button";

export function meta() {
  return [
    { title: "Tentang Kami | Amanah Selaras Karya" },
    {
      name: "description",
      content:
        "Profil, visi, misi, dan keunggulan layanan Amanah Selaras Karya sebagai mitra jual, beli, sewa, dan perantara properti.",
    },
  ];
}

export default function TentangKamiPage() {
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const aboutIntro =
    settings.siteContent?.aboutIntro?.trim() ||
    "Amanah Selaras Karya adalah perusahaan jasa jual, beli, sewa, dan perantara (broker) properti. Kami melayani kebutuhan klien individu (keluarga muda, pencari rumah pertama, investor pribadi) serta klien bisnis yang mencari ruko, gudang, atau lahan komersial.";
  const vision =
    settings.siteContent?.vision?.trim() ||
    "Menjadi mitra perantara properti yang dipercaya melalui proses transaksi yang amanah, transparan, dan terstruktur.";
  const aboutImageUrl =
    settings.siteContent?.aboutImageUrl?.trim() || "/images/about-interior.jpg";

  return (
    <div className="pb-16">
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Profil Perusahaan • Amanah Selaras Karya
          </p>
          <h1 className="mt-2 max-w-3xl font-serif text-3xl font-medium text-petrol sm:text-4xl">
            Mitra Properti Amanah & Transparan untuk Keluarga dan Pelaku Usaha
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="overflow-hidden rounded-lg border border-seafoam/50 bg-seafoam-soft lg:col-span-5">
            <img
              src={aboutImageUrl}
              alt="Detail arsitektur interior properti"
              width={382}
              height={512}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] h-full w-full object-cover lg:aspect-[4/5]"
            />
          </div>
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-petrol">
              Siapa Kami
            </h2>
            <p className="text-sm leading-relaxed text-petrol-muted">
              {aboutIntro}
            </p>
            <p className="text-sm leading-relaxed text-petrol-muted">
              Kami mengutamakan keterbukaan informasi kondisi fisik properti,
              harga penawaran yang jelas tanpa biaya tersembunyi, serta
              pendampingan proses survei, negosiasi langsung dengan pemilik,
              hingga koordinasi legalitas dan KPR sesuai ketentuan yang berlaku.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-seafoam/50 bg-surface p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              Visi Kami
            </p>
            <p className="mt-3 font-serif text-xl font-medium leading-relaxed text-petrol">
              {vision}
            </p>
          </div>

          <div className="rounded-lg border border-seafoam/50 bg-surface p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              Misi Kami
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-petrol-muted">
              <li>
                Menyajikan katalog properti yang rapi dengan informasi kondisi
                jujur.
              </li>
              <li>
                Mendampingi klien dari survei lokasi, negosiasi langsung, hingga
                koordinasi legalitas (SHM, AJB, balik nama) dan bantuan KPR.
              </li>
              <li>
                Memberikan jalur pemasaran yang jelas bagi pemilik aset yang
                ingin menjual atau menyewakan properti.
              </li>
            </ul>
          </div>
        </section>

        <section className="rounded-xl bg-seafoam-soft p-7 sm:p-10">
          <h2 className="font-serif text-2xl font-medium text-petrol">
            Keunggulan Layanan Kami
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-lg bg-petrol p-6 text-canvas">
              <h3 className="text-sm font-semibold text-white">
                Pendampingan Legalitas & KPR
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-seafoam-light">
                Pendampingan koordinasi dokumen SHM, AJB, balik nama, serta
                pengajuan KPR sesuai prosedur bank dan instansi terkait.
              </p>
            </div>
            <div className="rounded-lg border border-seafoam/50 bg-surface p-6">
              <h3 className="text-sm font-semibold text-petrol">
                Kurasi Jujur & Transparan
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-petrol-muted">
                Informasi kondisi fisik unit dan ketentuan biaya disampaikan
                apa adanya sejak awal tanpa biaya tersembunyi.
              </p>
            </div>
            <div className="rounded-lg border border-seafoam/50 bg-surface p-6">
              <h3 className="text-sm font-semibold text-petrol">
                Respons Cepat & Negosiasi Langsung
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-petrol-muted">
                Penjadwalan survei lokasi cepat dan difasilitasi negosiasi
                langsung bersama pemilik properti.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="primary">
              <Link to="/katalog">Jelajahi Katalog Properti</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/kontak">Hubungi Tim Kami</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
