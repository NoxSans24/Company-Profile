import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUp, MessageCircle, Send, X } from "lucide-react";
import type { BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_NUMBER } from "~/lib/utils";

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
  {
    label: "Lainnya",
    text: "Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai keperluan properti lainnya.",
  },
];

export function FloatingActions({ settings }: { settings: BusinessSettings }) {
  const { pathname } = useLocation();
  const isDetailPage = pathname.startsWith("/properti/");
  const [showTop, setShowTop] = useState(false);
  const [waOpen, setWaOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(0);
  const [customNote, setCustomNote] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!waOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWaOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setWaOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [waOpen]);

  const scrollToTop = () => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const baseText =
    QUICK_TOPICS[selectedTopic]?.text || settings.whatsappDefaultMessage;
  const fullMessage = customNote.trim()
    ? `${baseText} Catatan: ${customNote.trim()}`
    : baseText;
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber?.trim() || DEFAULT_WHATSAPP_NUMBER,
    fullMessage
  );

  return (
    <>
      {/* Left: WhatsApp Quick Popup & Trigger */}
      <div
        ref={wrapperRef}
        className={`fixed left-4 z-40 flex flex-col items-start gap-2.5 sm:left-5 ${
          isDetailPage ? "bottom-24 lg:bottom-5" : "bottom-5"
        }`}
      >
        {waOpen ? (
          <div
            role="dialog"
            aria-label="Popup konsultasi WhatsApp"
            className={`w-[calc(100vw-2rem)] max-w-sm overflow-y-auto rounded-[24px] border border-[#EAE2DE] bg-surface shadow-2xl shadow-ask-ink/15 ask-card-enter ${
              isDetailPage
                ? "max-h-[calc(100dvh-11rem)] lg:max-h-[calc(100dvh-7.5rem)]"
                : "max-h-[calc(100dvh-7.5rem)]"
            }`}
          >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-petrol-dark px-5 py-3.5 text-white">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/logo-ask-icon.png"
                    alt=""
                    aria-hidden="true"
                    width={28}
                    height={28}
                    className="h-8 w-8 rounded-full bg-canvas p-1 object-contain"
                  />
                  <div>
                    <p className="font-display text-sm font-bold leading-tight">
                      Amanah Selaras Karya
                    </p>
                    <p className="text-[11px] text-seafoam">
                      Konsultasi & Survei Properti
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWaOpen(false);
                    triggerRef.current?.focus();
                  }}
                  aria-label="Tutup popup WhatsApp"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white/90 hover:bg-white/15"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3.5 p-5">
                <p className="text-xs leading-relaxed text-ask-muted">
                  Pilih topik untuk langsung terhubung dengan penasihat properti
                  kami:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map((topic, idx) => (
                    <button
                      key={topic.label}
                      type="button"
                      aria-pressed={selectedTopic === idx}
                      onClick={() => setSelectedTopic(idx)}
                      className={`min-h-11 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ask-press ${
                        selectedTopic === idx
                          ? "bg-petrol text-white"
                          : "border border-[#E5DDD9] bg-canvas text-ask-ink hover:border-seafoam"
                      }`}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="wa-popup-note"
                    className="mb-1.5 block text-[11px] font-semibold text-ask-ink"
                  >
                    Pesan Tambahan (Opsional)
                  </label>
                  <textarea
                    id="wa-popup-note"
                    rows={2}
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Contoh: lokasi yang dicari atau jadwal survei"
                    className="w-full rounded-2xl border border-[#E6DDD9] bg-canvas px-3.5 py-2.5 text-xs text-ask-ink placeholder:text-ask-muted"
                  />
                </div>

                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setWaOpen(false)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-crimson-hover ask-press"
                  >
                    <Send aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Mulai Chat di WhatsApp</span>
                  </a>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] text-ask-muted">
                      Nomor WhatsApp resmi belum diatur di WordPress CMS. Anda
                      dapat mengirim pesan melalui halaman Kontak.
                    </p>
                    <Link
                      to="/kontak"
                      onClick={() => setWaOpen(false)}
                      className="inline-flex h-11 w-full items-center justify-center rounded-full bg-crimson text-xs font-bold uppercase tracking-wider text-white hover:bg-crimson-hover ask-press"
                    >
                      Buka Halaman Kontak
                    </Link>
                  </div>
                )}
            </div>
          </div>
        ) : null}

        {/* Trigger Button (Icon Only) */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setWaOpen((prev) => !prev)}
          aria-expanded={waOpen}
          aria-label="Buka konsultasi WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-crimson text-white shadow-lg shadow-ask-ink/20 hover:scale-105 hover:bg-crimson-hover ask-press"
        >
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {/* Right: Scroll-to-Top */}
      <div
        className={`fixed right-4 z-40 sm:right-5 ${
          isDetailPage ? "bottom-24 lg:bottom-5" : "bottom-5"
        }`}
      >
        {showTop ? (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Kembali ke atas"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-md hover:border-petrol-dark hover:bg-petrol-dark hover:text-white ask-arrow-btn ask-fade-in"
          >
            <ArrowUp aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </>
  );
}
