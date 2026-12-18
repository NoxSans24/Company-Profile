import { Link, useLoaderData, useOutletContext } from "react-router";
import { fetchFaqs, type BusinessSettings, type FaqItem } from "~/lib/wp-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Button } from "~/components/ui/button";

export function meta() {
  return [
    { title: "FAQ | Amanah Selaras Karya" },
    {
      name: "description",
      content:
        "Pertanyaan umum seputar alur transaksi properti, survei lokasi, pendampingan legalitas, KPR, dan titip jual di Amanah Selaras Karya.",
    },
  ];
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 1,
    question:
      "Bagaimana alur pembelian atau penyewaan properti melalui Amanah Selaras Karya?",
    answer:
      "Anda dapat memilih unit dari katalog atau menyampaikan kebutuhan kepada tim kami. Selanjutnya kami menjadwalkan survei lokasi, memfasilitasi negosiasi langsung dengan pemilik, serta mendampingi koordinasi dokumen transaksi dan legalitas sesuai ketentuan yang berlaku.",
  },
  {
    id: 2,
    question:
      "Apakah Amanah Selaras Karya membantu koordinasi legalitas dan proses KPR?",
    answer:
      "Ya. Tim kami membantu pendampingan koordinasi dokumen legalitas (SHM, AJB, balik nama) dan proses pemberkasan KPR. Keputusan persetujuan KPR serta penerbitan dokumen legal tetap mengikuti ketentuan bank dan instansi terkait.",
  },
  {
    id: 3,
    question: "Apakah ada biaya tersembunyi dalam proses transaksi?",
    answer:
      "Tidak. Ketentuan biaya, pajak transaksi, serta komisi jasa broker disampaikan secara terbuka di awal sebelum Anda mengambil keputusan.",
  },
  {
    id: 4,
    question:
      "Bagaimana cara menitipkan properti untuk dijual atau disewakan?",
    answer:
      "Anda dapat mengisi formulir singkat di halaman Titip Jual / Sewa atau menghubungi tim kami via WhatsApp. Tim akan menindaklanjuti untuk verifikasi data unit dan kesepakatan pemasaran.",
  },
];

export async function loader() {
  const res = await fetchFaqs();
  const items =
    res.data && res.data.items.length > 0 ? res.data.items : DEFAULT_FAQS;
  return { items, fromCms: Boolean(res.data && res.data.items.length > 0) };
}

export default function FaqPage() {
  const { items } = useLoaderData<typeof loader>();
  const { settings } = useOutletContext<{ settings: BusinessSettings }>();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Halo Amanah Selaras Karya, saya memiliki pertanyaan mengenai alur transaksi atau legalitas properti."
  );

  return (
    <div className="pb-16">
      <section className="border-b border-seafoam/40 bg-canvas">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Pertanyaan Umum (FAQ)
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-petrol sm:text-4xl">
            Seputar Alur Transaksi, Survei, Legalitas & KPR
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <Accordion
          type="single"
          collapsible
          defaultValue={items[0] ? String(items[0].id) : undefined}
          className="space-y-3"
        >
          {items.map((item) => (
            <AccordionItem key={item.id} value={String(item.id)}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-10 flex flex-col justify-between gap-4 rounded-lg border border-seafoam/60 bg-seafoam-soft p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-medium text-petrol">
              Masih ada pertanyaan lain?
            </h2>
            <p className="mt-1 text-sm text-petrol-muted">
              Konsultasikan langsung kebutuhan properti Anda dengan tim Amanah
              Selaras Karya.
            </p>
          </div>
          {waUrl ? (
            <Button asChild variant="primary">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                Tanya via WhatsApp
              </a>
            </Button>
          ) : (
            <Button asChild variant="primary">
              <Link to="/kontak">Hubungi Kami</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
