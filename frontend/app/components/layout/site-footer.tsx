import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowRight,
  Check,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { submitNewsletter, type BusinessSettings } from "~/lib/wp-api";
import { buildWhatsAppUrl } from "~/lib/utils";

export function SiteFooter({ settings }: { settings: BusinessSettings }) {
  const { pathname } = useLocation();
  const isDetailPage = pathname.startsWith("/properti/");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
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

  const addressLine = [settings.address?.trim(), settings.officeHours?.trim()]
    .filter(Boolean)
    .join(" · ");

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

        {/* Compact 4-Zone Grid */}
        <div className="relative z-10 grid grid-cols-1 gap-8 border-b border-white/10 pb-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand & Quick Contacts */}
          <div className="space-y-4 lg:col-span-4">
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

            <p className="max-w-xs text-xs leading-relaxed text-white/75 sm:text-[13px]">
              {settings.siteContent?.footerDescription?.trim() ||
                "Mitra jual, beli, sewa, dan perantara properti dengan pendampingan legalitas SHM, AJB, balik nama, hingga KPR."}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-medium tabular-nums text-white/90 transition-colors hover:bg-[#DB1B1A] ask-press"
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[#8CC7C3]"
                  />
                  <span>+{settings.whatsappNumber}</span>
                </a>
              ) : null}

              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/20 ask-press"
                >
                  <Mail
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[#8CC7C3]"
                  />
                  <span className="max-w-[190px] truncate">{settings.email}</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Explore Links (hidden on mobile matching zip) */}
          <nav
            aria-label="Jelajahi"
            className="hidden space-y-3 md:block lg:col-span-2"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8CC7C3]">
              Jelajahi
            </h2>
            <ul className="space-y-2 text-[13px] text-white/80">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-white ask-press"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  to="/katalog"
                  className="transition-colors hover:text-white ask-press"
                >
                  Katalog Properti
                </Link>
              </li>
              <li>
                <Link
                  to="/titip-jual"
                  className="transition-colors hover:text-white ask-press"
                >
                  Titip Jual / Sewa
                </Link>
              </li>
            </ul>
          </nav>

          {/* Company & Guides (hidden on mobile matching zip) */}
          <nav
            aria-label="Informasi"
            className="hidden space-y-3 md:block lg:col-span-2"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8CC7C3]">
              Informasi
            </h2>
            <ul className="space-y-2 text-[13px] text-white/80">
              <li>
                <Link
                  to="/tentang-kami"
                  className="transition-colors hover:text-white ask-press"
                >
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link
                  to="/artikel"
                  className="transition-colors hover:text-white ask-press"
                >
                  Artikel & Tips
                </Link>
              </li>
              <li>
                <Link
                  to="/kontak#faq"
                  className="transition-colors hover:text-white ask-press"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/kontak"
                  className="transition-colors hover:text-white ask-press"
                >
                  Kontak
                </Link>
              </li>
            </ul>
          </nav>

          {/* Compact Newsletter & Office Line */}
          <div className="space-y-3 lg:col-span-4">
            <div>
              <p className="font-editorial text-2xl leading-none text-[#8CC7C3]">
                Kabar Properti
              </p>
              <p className="mt-1 text-xs text-white/70">
                Terima update listing terkurasi & info KPR via email.
              </p>
            </div>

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
                className="h-12 w-full rounded-full border border-white/15 bg-white/10 pl-4 pr-14 text-xs text-white placeholder:text-white/55 focus:border-[#8CC7C3] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Daftar info listing"
                className="absolute right-0.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#18292F] transition-colors hover:bg-[#DB1B1A] hover:text-white disabled:opacity-60 ask-press"
              >
                {subscribed ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                ) : (
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                )}
              </button>
            </form>

            {subscribeError ? (
              <p role="alert" className="text-[11px] text-[#FCA5A5]">
                {subscribeError}
              </p>
            ) : subscribed ? (
              <p role="status" className="text-[11px] text-[#8CC7C3]">
                Terima kasih, email Anda telah tercatat.
              </p>
            ) : addressLine ? (
              <p className="inline-flex items-start gap-1.5 text-[11px] leading-snug text-white/65">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-3 w-3 shrink-0 text-[#8CC7C3]/85"
                />
                <span>{addressLine}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Minimal Bottom Bar */}
        <div className="relative z-10 pt-5 text-[11px] text-white/65">
          <p className="text-center sm:text-left">
            {settings.siteContent?.copyrightText?.trim() ||
              `© ${new Date().getFullYear()} PT Amanah Selaras Karya. Seluruh hak cipta dilindungi.`}
          </p>
        </div>
      </div>
    </footer>
  );
}
