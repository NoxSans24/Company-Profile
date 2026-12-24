import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Home,
  Star,
} from "lucide-react";
import type { PropertyItem, TestimonialItem } from "~/lib/wp-api";

const SLIDE_INTERVAL_MS = 2000;

const FALLBACK_PROPERTY_IMAGES = [
  "/images/ask-house-cluster.jpg",
  "/images/ask-ruko.jpg",
  "/images/ask-townhouse.jpg",
  "/images/ask-apartment.jpg",
  "/images/ask-kavling.jpg",
];

interface ResolvedTestimonial extends TestimonialItem {
  resolvedImage: string;
  resolvedPropertyLabel: string;
  resolvedTransaction: string;
  resolvedSlug: string | null;
  ratingClamped: number;
  initials: string;
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "AS"
  );
}

function matchPropertyForTestimonial(
  t: TestimonialItem,
  properties: PropertyItem[]
): PropertyItem | null {
  if (properties.length === 0) return null;
  if (t.propertySlug) {
    const exact = properties.find((p) => p.slug === t.propertySlug);
    if (exact) return exact;
  }
  const haystack = `${t.role ?? ""} ${t.quote ?? ""} ${t.propertyLabel ?? ""}`.toLowerCase();
  const typeKeywords: Array<[string, string[]]> = [
    ["ruko", ["ruko", "komersial"]],
    ["apartemen", ["apartemen", "investor", "sewa"]],
    ["tanah_kavling", ["kavling", "tanah"]],
    ["rumah_primary", ["cluster", "rumah pertama", "bsd", "bintaro"]],
    ["rumah_secondary", ["rumah", "villa", "depok", "kemang", "sentul"]],
  ];
  const cityMatch = properties.find((p) => {
    const cityTokens = p.lokasi
      .toLowerCase()
      .split(/[,\s]+/)
      .filter((tok) => tok.length >= 4);
    return cityTokens.some((tok) => haystack.includes(tok));
  });
  if (cityMatch) return cityMatch;

  for (const [tipe, words] of typeKeywords) {
    if (words.some((w) => haystack.includes(w))) {
      const hit = properties.find((p) => p.tipe === tipe);
      if (hit) return hit;
    }
  }
  return null;
}

function inferTransactionLabel(t: TestimonialItem, matched: PropertyItem | null): string {
  if (t.propertyTransaction?.trim()) return t.propertyTransaction.trim();
  const roleLower = (t.role ?? "").toLowerCase();
  if (roleLower.includes("sewa") || matched?.tujuan === "sewa") return "Unit Disewa";
  if (roleLower.includes("pemilik") || roleLower.includes("titip")) return "Unit Terjual";
  if (roleLower.includes("investor")) return "Unit Investasi";
  return "Unit Dibeli";
}

function ClientAvatar({
  src,
  name,
  initials,
  className = "h-12 w-12 text-xs",
}: {
  src?: string;
  name: string;
  initials: string;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={`Foto ${name}`}
        width={56}
        height={56}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-petrol font-bold text-white`}
    >
      {initials}
    </span>
  );
}

export function TestimonialsMarquee({
  testimonials,
  properties = [],
}: {
  testimonials: TestimonialItem[];
  properties?: PropertyItem[];
}) {
  const items = useMemo<ResolvedTestimonial[]>(() => {
    return testimonials.map((t, idx) => {
      const matched = matchPropertyForTestimonial(t, properties);
      const fallbackImg =
        matched?.gallery?.[0]?.url ||
        FALLBACK_PROPERTY_IMAGES[idx % FALLBACK_PROPERTY_IMAGES.length];
      return {
        ...t,
        resolvedImage: t.propertyImageUrl?.trim() || fallbackImg,
        resolvedPropertyLabel:
          t.propertyLabel?.trim() ||
          matched?.title ||
          t.role?.trim() ||
          "Properti Terverifikasi",
        resolvedTransaction: inferTransactionLabel(t, matched),
        resolvedSlug: t.propertySlug?.trim() || matched?.slug || null,
        ratingClamped: Math.max(1, Math.min(5, Math.round(t.rating ?? 5))),
        initials: getInitials(t.name),
      };
    });
  }, [testimonials, properties]);

  const count = items.length;
  const canLoop = count >= 2;

  const [activeIndex, setActiveIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [brokenBgs, setBrokenBgs] = useState<Record<string, boolean>>({});
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex >= count) setActiveIndex(0);
  }, [activeIndex, count]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const isPaused = hoverPaused || reducedMotion;

  const goTo = useCallback(
    (nextIdx: number) => {
      if (!canLoop) return;
      setActiveIndex(((nextIdx % count) + count) % count);
      setCycleKey((k) => k + 1);
    },
    [canLoop, count]
  );

  const step = useCallback(
    (delta: 1 | -1) => {
      if (!canLoop) return;
      setActiveIndex((prev) => (prev + delta + count) % count);
      setCycleKey((k) => k + 1);
    },
    [canLoop, count]
  );

  useEffect(() => {
    if (!canLoop || isPaused) return;
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % count);
      setCycleKey((k) => k + 1);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canLoop, count, isPaused, cycleKey]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || !canLoop) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) step(1);
    else step(-1);
  };

  const activeItem = items[activeIndex] ?? items[0];

  if (count === 0 || !activeItem) {
    return (
      <div className="mx-auto max-w-3xl rounded-[28px] border border-[#EAE2DE] bg-surface p-8 text-center shadow-sm sm:p-10">
        <p className="font-editorial text-2xl text-petrol">Ulasan Terverifikasi</p>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ask-muted">
          Kami hanya menayangkan testimoni dari klien yang telah selesai
          bertransaksi dan memberikan izin publikasi. Ulasan terverifikasi akan
          tampil otomatis di sini setelah dipublikasikan melalui CMS.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/tentang-kami"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-petrol px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-petrol-dark ask-press"
          >
            <span>Pelajari Standar Kami</span>
          </Link>
          <Link
            to="/kontak"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DDD4CF] bg-canvas px-6 text-xs font-semibold text-ask-ink hover:border-petrol ask-press"
          >
            <span>Konsultasi Langsung</span>
          </Link>
        </div>
      </div>
    );
  }

  const formattedIndex = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(count).padStart(2, "0");

  return (
    <div
      className="mx-auto w-full max-w-6xl"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={() => setHoverPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Testimoni klien Amanah Selaras Karya"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
        {/* Right on desktop / Top on mobile & tablet: Layered 3D Fanned Property Story Deck */}
        <div
          className="order-1 lg:order-2 lg:col-span-7"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStartX.current = null;
          }}
        >
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[540px] pr-6 pb-4 select-none sm:aspect-[16/11] sm:max-w-[600px] sm:pr-10 sm:pb-6 lg:max-w-none lg:pr-14 lg:pb-6">
            {items.map((item, idx) => {
              const offset = (idx - activeIndex + count) % count;
              const isFront = offset === 0;
              const isSecond = offset === 1;
              const isThird = offset === 2;
              const isLeaving = offset === count - 1 && count > 2;
              const imgFailed = brokenBgs[item.resolvedImage];

              let transform = "translate3d(-32px, 6px, 0) scale(0.92) rotate(-4deg)";
              let opacity = 0;
              let zIndex = 0;
              let filter = "brightness(0.88)";

              if (isFront) {
                transform = "translate3d(0, 0, 0) scale(1) rotate(0deg)";
                opacity = 1;
                zIndex = 30;
                filter = "brightness(1)";
              } else if (isSecond) {
                transform = "translate3d(26px, 10px, 0) scale(0.935) rotate(3.2deg)";
                opacity = 0.92;
                zIndex = 20;
                filter = "brightness(0.84)";
              } else if (isThird) {
                transform = "translate3d(48px, 20px, 0) scale(0.87) rotate(6deg)";
                opacity = 0.65;
                zIndex = 10;
                filter = "brightness(0.74)";
              } else if (isLeaving) {
                transform = "translate3d(-36px, 8px, 0) scale(0.92) rotate(-4deg)";
                opacity = 0;
                zIndex = 5;
              }

              return (
                <div
                  key={`${item.name}-${item.resolvedImage}-${idx}`}
                  aria-hidden={!isFront}
                  onClick={() => {
                    if (!isFront && canLoop) goTo(idx);
                  }}
                  role={!isFront && (isSecond || isThird) ? "button" : undefined}
                  tabIndex={!isFront && isSecond ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (
                      !isFront &&
                      isSecond &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      goTo(idx);
                    }
                  }}
                  className={`absolute inset-y-0 left-0 right-6 overflow-hidden rounded-[26px] bg-[#16313B] transition-[transform,opacity,filter,box-shadow] duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:right-10 sm:rounded-[30px] lg:right-14 lg:rounded-[34px] ${
                    isFront
                      ? "shadow-[0_32px_64px_-22px_rgba(18,38,45,0.42)]"
                      : isSecond || isThird
                        ? "cursor-pointer shadow-[0_18px_40px_-20px_rgba(18,38,45,0.32)] hover:brightness-95"
                        : "pointer-events-none"
                  }`}
                  style={{
                    transform,
                    opacity,
                    zIndex,
                    filter,
                    transformOrigin: "center bottom",
                  }}
                >
                  {imgFailed ? (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2B687B] via-[#1C4856] to-[#0F242C]">
                      <Home
                        aria-hidden="true"
                        className="h-14 w-14 text-white/35"
                      />
                    </div>
                  ) : (
                    <img
                      src={item.resolvedImage}
                      alt={`Foto properti: ${item.resolvedPropertyLabel}`}
                      width={1120}
                      height={840}
                      loading="eager"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenBgs((prev) => ({
                          ...prev,
                          [item.resolvedImage]: true,
                        }))
                      }
                      className="h-full w-full object-cover object-center"
                      style={
                        isFront && !reducedMotion
                          ? {
                              animation: `askPropertyDrift ${SLIDE_INTERVAL_MS + 400}ms ease-out forwards`,
                              animationPlayState: isPaused ? "paused" : "running",
                            }
                          : undefined
                      }
                    />
                  )}

                  {/* Top-Right Compact Index inside Front Card */}
                  {isFront && canLoop ? (
                    <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full bg-[#0F242C]/50 px-3 py-1 text-[11px] font-semibold tracking-wider text-white/95 backdrop-blur-md ring-1 ring-white/20 tabular-nums sm:right-5 sm:top-5">
                      {formattedIndex} / {formattedTotal}
                    </div>
                  ) : null}

                  {/* Floating Frosted Glass Unit Bar docked inside Bottom of Front Card */}
                  <div
                    className={`absolute inset-x-3 bottom-3 z-20 transition-opacity duration-500 sm:inset-x-4 sm:bottom-4 ${
                      isFront ? "opacity-100" : "pointer-events-none opacity-0"
                    }`}
                  >
                    {item.resolvedSlug ? (
                      <Link
                        to={`/properti/${item.resolvedSlug}`}
                        className="group/unit flex items-center justify-between gap-3 rounded-[18px] bg-[#0F242C]/55 px-4 py-3 text-white backdrop-blur-xl ring-1 ring-white/20 transition-colors duration-200 hover:bg-[#0F242C]/72 sm:rounded-[20px] sm:px-5 sm:py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#9DD4D0]">
                            {item.resolvedTransaction}
                          </p>
                          <p className="mt-0.5 truncate font-display text-[13px] font-semibold text-white sm:text-sm">
                            {item.resolvedPropertyLabel}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform duration-200 group-hover/unit:translate-x-0.5 group-hover/unit:-translate-y-0.5 group-hover/unit:bg-white/25"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    ) : (
                      <div className="flex items-center justify-between gap-3 rounded-[18px] bg-[#0F242C]/55 px-4 py-3 text-white backdrop-blur-xl ring-1 ring-white/20 sm:rounded-[20px] sm:px-5 sm:py-3.5">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#9DD4D0]">
                            {item.resolvedTransaction}
                          </p>
                          <p className="mt-0.5 truncate font-display text-[13px] font-semibold text-white sm:text-sm">
                            {item.resolvedPropertyLabel}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Left on desktop / Bottom on mobile & tablet: Open Editorial Quote directly on Canvas */}
        <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5">
          {/* Top Star Row */}
          <div
            role="img"
            aria-label={`Rating ${activeItem.ratingClamped} dari 5 bintang`}
            className="flex items-center gap-1"
          >
            {Array.from({ length: 5 }).map((_, starIdx) => (
              <Star
                key={starIdx}
                aria-hidden="true"
                className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${
                  starIdx < activeItem.ratingClamped
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "fill-transparent text-[#D6CDC8]"
                }`}
              />
            ))}
          </div>

          {/* Big Bold Modern Quote — fixed min-height keeps layout rock-steady every 2s */}
          <div className="mt-5 flex min-h-[144px] flex-col justify-center sm:min-h-[132px] lg:mt-6 lg:min-h-[192px]">
            <blockquote
              key={`quote-${activeIndex}-${cycleKey}`}
              aria-live={isPaused ? "polite" : "off"}
              className="font-display text-[20px] font-semibold leading-[1.45] tracking-[-0.02em] text-ask-ink sm:text-[23px] lg:text-[25px] lg:leading-[1.42] xl:text-[27px]"
              style={
                !reducedMotion
                  ? {
                      animation:
                        "askQuoteSwap 460ms cubic-bezier(0.22, 1, 0.36, 1) both",
                    }
                  : undefined
              }
            >
              &ldquo;{activeItem.quote}&rdquo;
            </blockquote>
          </div>

          {/* Author Lockup */}
          <div
            key={`author-${activeIndex}-${cycleKey}`}
            className="mt-6 flex items-center gap-3.5"
            style={
              !reducedMotion
                ? {
                    animation:
                      "askQuoteSwap 420ms cubic-bezier(0.22, 1, 0.36, 1) 50ms both",
                  }
                : undefined
            }
          >
            <ClientAvatar
              src={activeItem.avatarUrl}
              name={activeItem.name}
              initials={activeItem.initials}
              className="h-12 w-12 text-xs ring-2 ring-white shadow-sm sm:h-[52px] sm:w-[52px]"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-bold leading-snug text-ask-ink sm:text-base">
                {activeItem.name}
              </p>
              {activeItem.role ? (
                <p className="mt-0.5 truncate text-xs text-ask-muted sm:text-[13px]">
                  {activeItem.role}
                </p>
              ) : null}
            </div>
          </div>

          {/* Sleek 2-Second Progress Bars + Circular Tactile Controls */}
          {canLoop ? (
            <div className="mt-8 flex items-center gap-5 border-t border-[#DFD6D1] pt-6">
              <div
                className="flex flex-1 items-center gap-1.5"
                role="tablist"
                aria-label="Pilih ulasan klien"
              >
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const isDone = idx < activeIndex;
                  return (
                    <button
                      key={`${item.name}-bar-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Lihat testimoni ${item.name}`}
                      onClick={() => goTo(idx)}
                      className="group flex h-8 flex-1 items-center"
                    >
                      <span className="block h-[3px] w-full overflow-hidden rounded-full bg-[#D9CFC9] transition-colors group-hover:bg-[#C6B9B2]">
                        {isActive ? (
                          <span
                            key={`fill-${activeIndex}-${cycleKey}`}
                            className="block h-full w-full origin-left rounded-full bg-petrol"
                            style={
                              reducedMotion
                                ? { transform: "scaleX(1)" }
                                : {
                                    animation: `askSegmentFill ${SLIDE_INTERVAL_MS}ms linear forwards`,
                                    animationPlayState: isPaused
                                      ? "paused"
                                      : "running",
                                  }
                            }
                          />
                        ) : isDone ? (
                          <span className="block h-full w-full rounded-full bg-petrol/40" />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Testimoni sebelumnya"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ask-ink shadow-sm ring-1 ring-[#E4DBD6] transition-all duration-200 hover:bg-petrol hover:text-white hover:ring-petrol ask-press"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Testimoni berikutnya"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-petrol text-white shadow-sm transition-all duration-200 hover:bg-petrol-dark ask-press"
                >
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
