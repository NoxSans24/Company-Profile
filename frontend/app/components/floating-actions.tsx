import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, MessageCircle, Send, X } from "lucide-react";
import type { BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl } from "~/lib/utils";
import { Button } from "~/components/ui/button";

const QUICK_TOPICS = [
  {
    label: "Cari / Beli Properti",
    text: "Halo Amanah Selaras Karya, saya ingin berkonsultasi untuk mencari properti yang sesuai kebutuhan.",
  },
  {
    label: "Jadwalkan Survei",
    text: "Halo Amanah Selaras Karya, saya ingin menjadwalkan survei lokasi properti.",
  },
  {
    label: "Titip Jual / Sewa",
    text: "Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai layanan titip jual / sewa properti.",
  },
  {
    label: "Konsultasi KPR",
    text: "Halo Amanah Selaras Karya, saya ingin bertanya mengenai panduan dan bantuan proses KPR.",
  },
];

export function FloatingActions({ settings }: { settings: BusinessSettings }) {
  const [showTop, setShowTop] = useState(false);
  const [waOpen, setWaOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(0);
  const [customNote, setCustomNote] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!waOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWaOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [waOpen]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const baseText =
    QUICK_TOPICS[selectedTopic]?.text || settings.whatsappDefaultMessage;
  const fullMessage = customNote.trim()
    ? `${baseText} Catatan: ${customNote.trim()}`
    : baseText;
  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, fullMessage);

  return (
    <>
      {/* Left: WhatsApp Quick Popup & Trigger */}
      <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2.5 sm:bottom-5 sm:left-5">
        <AnimatePresence>
        {waOpen ? (
          <motion.div
            role="dialog"
            aria-label="Popup konsultasi WhatsApp"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-xl border border-seafoam/60 bg-surface shadow-xl"
          >
            <div className="flex items-center justify-between bg-petrol px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/logo-ask-icon.png"
                  alt=""
                  aria-hidden="true"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded bg-canvas p-0.5 object-contain"
                />
                <div>
                  <p className="font-serif text-sm font-semibold leading-tight">
                    Amanah Selaras Karya
                  </p>
                  <p className="text-[11px] text-seafoam-light">
                    Konsultasi & Survei Properti
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWaOpen(false)}
                aria-label="Tutup popup WhatsApp"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-white/90 hover:bg-petrol-dark"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-4">
              <p className="text-xs leading-relaxed text-petrol-muted">
                Pilih topik yang ingin Anda tanyakan untuk langsung terhubung
                dengan tim kami:
              </p>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((topic, idx) => (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() => setSelectedTopic(idx)}
                    className={`min-h-9 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selectedTopic === idx
                        ? "bg-petrol text-white"
                        : "border border-seafoam/60 bg-canvas text-petrol hover:bg-seafoam-soft"
                    }`}
                  >
                    {topic.label}
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="wa-popup-note"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-petrol-muted"
                >
                  Pesan Tambahan (Opsional)
                </label>
                <textarea
                  id="wa-popup-note"
                  rows={2}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Contoh: lokasi yang dicari atau jadwal survei"
                  className="w-full rounded border border-seafoam/60 bg-canvas p-2.5 text-xs text-petrol placeholder:text-petrol-muted/80"
                />
              </div>

              {waUrl ? (
                <Button asChild variant="primary" className="w-full">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setWaOpen(false)}
                  >
                    <Send aria-hidden="true" className="h-4 w-4" />
                    Mulai Chat di WhatsApp
                  </a>
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-petrol-muted">
                    Nomor WhatsApp resmi belum diatur di WordPress CMS. Anda
                    dapat mengirim pesan lewat halaman Kontak.
                  </p>
                  <Button asChild variant="primary" className="w-full">
                    <Link to="/kontak" onClick={() => setWaOpen(false)}>
                      Buka Halaman Kontak
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

        {/* Floating WhatsApp Trigger Button */}
        <motion.button
          type="button"
          onClick={() => setWaOpen((prev) => !prev)}
          aria-expanded={waOpen}
          aria-label="Buka konsultasi WhatsApp"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1E7A52] px-3.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#176242] sm:min-h-12 sm:px-4"
        >
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
          <span className="hidden sm:inline">WhatsApp</span>
        </motion.button>
      </div>

      {/* Right: Scroll-to-Top Popup Button */}
      <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
        <AnimatePresence>
          {showTop ? (
            <motion.button
              type="button"
              onClick={scrollToTop}
              aria-label="Kembali ke atas"
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.18 }}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-seafoam/70 bg-petrol text-white shadow-md transition-colors hover:bg-petrol-dark"
            >
              <ArrowUp aria-hidden="true" className="h-5 w-5" />
            </motion.button>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}
