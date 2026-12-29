import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from "lucide-react";
import { submitNewsletter, type BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_NUMBER } from "~/lib/utils";

export function SiteFooter({ settings }: { settings: BusinessSettings }) {
  const { pathname } = useLocation();
  const isDetailPage = pathname.startsWith("/properti/");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const whatsappNumber =
    settings.whatsappNumber?.trim() || DEFAULT_WHATSAPP_NUMBER;
  const whatsappDisplay =
    whatsappNumber === DEFAULT_WHATSAPP_NUMBER
      ? "+62 811-1234-5678"
      : `+${whatsappNumber.replace(/^\+/, "")}`;
  const contactEmail = settings.email?.trim() || "halo@amanahselaraskarya.id";
  const contactAddress =
    settings.address?.trim() ||
    "Jl. Boulevard Graha Raya No. 12, Pakulonan Barat, Tangerang Selatan, Banten 15326";
  const contactOfficeHours =
    settings.officeHours?.trim() || "Senin – Sabtu, 09.00 – 18.00 WIB";

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    settings.whatsappDefaultMessage ||
      "Halo Amanah Selaras Karya, saya ingin menanyakan layanan jual, beli, atau sewa properti."
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setSubscribeError("Masukkan alamat email yang valid.");
      return;
    }
    setSubmitting(true);
    setSubscribeError(null);
    const res = await submitNewsletter(clean);
    setSubmitting(false);
    if (res.error || !res.data?.ok) {
      setSubscribeError(
        res.error || "Gagal menyimpan email. Silakan coba lagi."
      );
      return;
    }
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer
      className={`bg-[#FFF7F5] px-3 pt-6 sm:px-6 lg:px-8 ${
        isDetailPage ? "pb-40 lg:pb-24" : "pb-24"
      }`}
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#18292F] px-6 pb-8 pt-10 text-white shadow-xl shadow-[#18292F]/12 sm:px-10 lg:px-12">
        {/* Subtle seafoam ambient glow matching zip design */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#8CC7C3]/14 blur-3xl"
          aria-hidden="true"
        />

        {/* Top Row: Brand + 2-Col Links + Hubungi Kami */}
        <div className="relative z-10 grid grid-cols-1 gap-7 pb-7 md:grid-cols-2 md:gap-8 md:pb-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Brand & Tagline */}
          <div className="space-y-4 md:col-span-2 lg:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center ask-press"
              aria-label="Beranda PT Amanah Selaras Karya"
            >
              <img
                src="/images/logo-ask-white.png"
                alt="Logo PT Amanah Selaras Karya"
                width={152}
                height={50}
                className="h-11 w-auto select-none object-contain"
              />
            </Link>

            <p className="max-w-sm text-[15px] leading-relaxed text-white/80 lg:text-[14px]">
              {settings.siteContent?.footerDescription?.trim() ||
                "Solusi jual, beli, dan sewa properti dengan layanan profesional, transparan, dan terpercaya."}
            </p>
          </div>

          {/* 2-Column Links (no section headings) */}
          <nav
            aria-label="Navigasi footer"
            className="grid grid-cols-2 gap-x-6 pt-1 text-[15px] text-white/90 md:col-span-1 md:pt-2 lg:col-span-4 lg:gap-x-8 lg:text-[14px]"
          >
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  to="/tentang-kami"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link
                  to="/katalog"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Properti
                </Link>
              </li>
              <li>
                <Link
                  to="/kontak"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Hubungi Kami
                </Link>
              </li>
            </ul>

            <ul className="space-y-2">
              <li>
                <Link
                  to="/titip-jual"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Jual Properti
                </Link>
              </li>
              <li>
                <Link
                  to="/katalog?tujuan=jual"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Beli Properti
                </Link>
              </li>
              <li>
                <Link
                  to="/katalog?tujuan=sewa"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Sewa Properti
                </Link>
              </li>
              <li>
                <Link
                  to="/kontak"
                  className="inline-flex items-center py-0.5 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  Konsultasi Properti
                </Link>
              </li>
            </ul>
          </nav>

          {/* Hubungi Kami */}
          <div className="space-y-4 border-t border-white/10 pt-7 md:col-span-1 md:border-l md:border-t-0 md:border-white/15 md:pl-8 md:pt-0 lg:col-span-4">
            <h2 className="text-xl font-bold text-[#8CC7C3]">Hubungi Kami</h2>

            <ul className="space-y-3.5 text-[14px] leading-snug text-white/90">
              <li>
                <a
                  href={waUrl || `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#8CC7C3]"
                  />
                  <span className="tabular-nums">{whatsappDisplay}</span>
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-start gap-3 transition-colors hover:text-[#8CC7C3] ask-press"
                >
                  <Mail
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#8CC7C3]"
                  />
                  <span className="break-all">{contactEmail}</span>
                </a>
              </li>

              <li className="flex items-start gap-3">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#8CC7C3]"
                />
                <span>{contactAddress}</span>
              </li>

              <li className="flex items-start gap-3">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#8CC7C3]"
                />
                <span>{contactOfficeHours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Middle Row: Kabar Properti Newsletter */}
        <div className="relative z-10 border-t border-white/10 py-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
                <Mail aria-hidden="true" className="h-6 w-6" />
              </div>
              <div className="h-11 w-px shrink-0 bg-white/25" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight text-white">
                  Kabar Properti
                </p>
                <p className="mt-0.5 text-[13px] leading-snug text-white/75">
                  Dapatkan informasi properti terbaru langsung ke email Anda.
                </p>
              </div>
            </div>

            <div className="w-full md:max-w-sm lg:max-w-md">
              <form
                onSubmit={(e) => void handleSubscribe(e)}
                className="relative flex items-center"
              >
                <input
                  type="email"
                  required
                  disabled={submitting}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubscribed(false);
                    setSubscribeError(null);
                  }}
                  placeholder="Alamat email Anda..."
                  aria-label="Alamat email untuk info listing terbaru"
                  className="h-12 w-full rounded-full border border-white/40 bg-transparent pl-5 pr-14 text-[13px] text-white placeholder:text-white/60 focus:border-[#8CC7C3] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Daftar info listing"
                  className="absolute right-0 flex h-12 w-12 items-center justify-center rounded-full bg-[#3BB5AA] text-white transition-colors hover:bg-[#2F9E94] disabled:opacity-60 ask-press"
                >
                  {subscribed ? (
                    <Check aria-hidden="true" className="h-5 w-5" />
                  ) : (
                    <Send aria-hidden="true" className="h-5 w-5" />
                  )}
                </button>
              </form>

              {subscribeError ? (
                <p role="alert" className="mt-2 text-[11px] text-[#FCA5A5]">
                  {subscribeError}
                </p>
              ) : subscribed ? (
                <p role="status" className="mt-2 text-[11px] text-[#8CC7C3]">
                  Terima kasih, email Anda telah tercatat.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Minimal Bottom Bar */}
        <div className="relative z-10 border-t border-white/10 pt-5 text-[11px] text-white/65">
          <p className="text-center sm:text-left">
            {settings.siteContent?.copyrightText?.trim() ||
              `© ${new Date().getFullYear()} PT Amanah Selaras Karya. Seluruh hak cipta dilindungi.`}
          </p>
        </div>
      </div>
    </footer>
  );
}
