import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

export interface ApproachCardItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  image: string;
  to: string;
}

type DeckSlot = "front" | "right" | "far-right" | "left" | "far-left" | "back";

export function StackedApproachDeck({ cards }: { cards: ApproachCardItem[] }) {
  const [activeIdx, setActiveIdx] = useState(() =>
    cards.length >= 5 ? 2 : cards.length > 1 ? 1 : 0
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const count = cards.length;

  useEffect(() => {
    if (count < 2 || isPaused || isDragging) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % count);
    }, 4000);
    return () => clearInterval(timer);
  }, [count, isPaused, isDragging]);

  if (count === 0) return null;

  const step = (dir: -1 | 1) => {
    setDirection(dir);
    setActiveIdx((prev) => (prev + dir + count) % count);
  };

  const jumpTo = (targetIdx: number) => {
    if (targetIdx === activeIdx) return;
    const forwardDiff = (targetIdx - activeIdx + count) % count;
    setDirection(forwardDiff <= count / 2 ? 1 : -1);
    setActiveIdx(targetIdx);
  };

  const getRelativeSlot = (idx: number): DeckSlot => {
    const diff = (idx - activeIdx + count) % count;
    if (diff === 0) return "front";
    if (diff === 1) return "right";
    if (diff === count - 1) return "left";
    if (count >= 5) {
      if (diff === 2) return "far-right";
      if (diff === count - 2) return "far-left";
    }
    return "back";
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragStartX.current = e.clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    setDragOffset(Math.max(-140, Math.min(140, dx)));
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    if (dragOffset < -55) step(1);
    else if (dragOffset > 55) step(-1);
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const captionMotionClass =
    direction === 1 ? "ask-slide-next" : "ask-slide-prev";

  return (
    <div
      className="select-none space-y-8 outline-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          step(1);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          step(-1);
        }
      }}
    >
      {/* Stacked Deck Stage */}
      <div
        className="relative mx-auto flex h-[390px] max-w-6xl touch-pan-y items-center justify-center sm:h-[455px]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        aria-roledescription="carousel"
        aria-label="Tumpukan kartu pendekatan Amanah Selaras"
      >
        {cards.map((card, idx) => {
          const slot = getRelativeSlot(idx);
          const isFront = slot === "front";
          const isBack = slot === "back";
          const isFar = slot === "far-left" || slot === "far-right";

          let slotClass = "";
          let inlineTransform = "translate3d(0, 0, 0) rotate(0deg)";

          if (isFront) {
            slotClass =
              "z-30 opacity-100 shadow-2xl shadow-ask-ink/20 cursor-grab active:cursor-grabbing translate-x-0 translate-y-0 scale-100 rotate-0";
            if (isDragging) {
              inlineTransform = `translate3d(${dragOffset}px, ${Math.abs(dragOffset) * 0.04}px, 0) rotate(${dragOffset * 0.045}deg)`;
            }
          } else if (slot === "right") {
            slotClass =
              "z-20 opacity-92 shadow-xl shadow-ask-ink/12 cursor-pointer hover:opacity-100 translate-x-[14%] sm:translate-x-[38%] md:translate-x-[44%] lg:translate-x-[46%] translate-y-3 sm:translate-y-4 scale-[0.87] sm:scale-[0.86] rotate-[5deg] hover:rotate-[3deg]";
          } else if (slot === "left") {
            slotClass =
              "z-20 opacity-92 shadow-xl shadow-ask-ink/12 cursor-pointer hover:opacity-100 -translate-x-[14%] sm:-translate-x-[38%] md:-translate-x-[44%] lg:-translate-x-[46%] translate-y-3 sm:translate-y-4 scale-[0.87] sm:scale-[0.86] -rotate-[5deg] hover:-rotate-[3deg]";
          } else if (slot === "far-right") {
            slotClass =
              "z-10 opacity-75 shadow-lg shadow-ask-ink/10 cursor-pointer hover:opacity-95 translate-x-[26%] sm:translate-x-[72%] md:translate-x-[82%] lg:translate-x-[88%] translate-y-6 sm:translate-y-9 scale-[0.74] rotate-[10deg] hover:rotate-[7.5deg]";
          } else if (slot === "far-left") {
            slotClass =
              "z-10 opacity-75 shadow-lg shadow-ask-ink/10 cursor-pointer hover:opacity-95 -translate-x-[26%] sm:-translate-x-[72%] md:-translate-x-[82%] lg:-translate-x-[88%] translate-y-6 sm:translate-y-9 scale-[0.74] -rotate-[10deg] hover:-rotate-[7.5deg]";
          } else {
            slotClass =
              "z-0 pointer-events-none opacity-0 translate-x-0 translate-y-8 scale-[0.68] rotate-0";
          }

          return (
            <article
              key={card.id}
              aria-hidden={isBack || undefined}
              onClick={() => {
                if (!isFront && !isBack) jumpTo(idx);
              }}
              style={{
                transform: inlineTransform,
                transitionProperty: isDragging
                  ? "none"
                  : "transform, translate, scale, rotate, opacity, box-shadow",
                transitionDuration: isDragging ? "0ms" : "600ms",
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`absolute h-[350px] w-[72%] overflow-hidden rounded-[26px] border border-white/60 bg-ask-ink text-white sm:h-[405px] sm:w-[320px] md:w-[340px] lg:w-[360px] ${slotClass}`}
            >
              <img
                src={card.image}
                alt={card.title}
                width={640}
                height={480}
                loading="lazy"
                className={`pointer-events-none h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isFront ? "scale-100" : "scale-[1.06]"
                }`}
              />
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isFront
                    ? "bg-gradient-to-t from-ask-ink/95 via-ask-ink/35 to-ask-ink/15"
                    : "bg-gradient-to-t from-ask-ink/85 via-ask-ink/50 to-ask-ink/30"
                }`}
                aria-hidden="true"
              />

              {/* Top Row */}
              <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                <span className="rounded-full bg-ask-ink/55 px-3 py-1 text-[11px] font-semibold text-white">
                  {card.tag}
                </span>

                {isFront ? (
                  <Link
                    to={card.to}
                    aria-label={`Buka ${card.title}`}
                    className="group/arrow flex h-11 w-11 items-center justify-center rounded-full bg-white text-ask-ink hover:bg-petrol-dark hover:text-white ask-arrow-btn"
                  >
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-200 group-hover/arrow:-translate-y-0.5 group-hover/arrow:translate-x-0.5"
                    />
                  </Link>
                ) : (
                  <button
                    type="button"
                    tabIndex={isBack ? -1 : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      jumpTo(idx);
                    }}
                    aria-label={`Tampilkan kartu ${card.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25 text-white hover:bg-white/40 ask-arrow-btn"
                  >
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Bottom Caption */}
              <div
                className={`absolute bottom-0 left-0 right-0 p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-7 ${
                  isFront
                    ? "translate-y-0 opacity-100"
                    : isFar
                      ? "pointer-events-none translate-y-4 opacity-0 sm:opacity-45"
                      : "pointer-events-none translate-y-3 opacity-0 sm:opacity-65"
                }`}
              >
                <h3 className="mb-2 font-display text-xl font-bold leading-snug sm:text-2xl">
                  {card.title}
                </h3>
                <p className="line-clamp-3 text-xs leading-relaxed text-white/90 sm:text-sm">
                  {card.description}
                </p>
              </div>
            </article>
          );
        })}

        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Kartu sebelumnya"
          className="group/prev absolute left-4 top-1/2 z-40 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-lg hover:border-petrol-dark hover:bg-petrol-dark hover:text-white sm:flex ask-arrow-btn"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-200 group-hover/prev:-translate-x-0.5"
          />
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Kartu berikutnya"
          className="group/next absolute right-4 top-1/2 z-40 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-lg hover:border-petrol-dark hover:bg-petrol-dark hover:text-white sm:flex ask-arrow-btn"
        >
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-200 group-hover/next:translate-x-0.5"
          />
        </button>
      </div>

      {/* Mobile Prev/Next Controls (below stage so they never overlap cards) */}
      <div className="flex items-center justify-center gap-4 sm:hidden">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Kartu sebelumnya"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-sm hover:border-petrol-dark hover:bg-petrol-dark hover:text-white ask-arrow-btn"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold tabular-nums text-ask-muted">
          {activeIdx + 1} / {count}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Kartu berikutnya"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ask-border bg-surface text-ask-ink shadow-sm hover:border-petrol-dark hover:bg-petrol-dark hover:text-white ask-arrow-btn"
        >
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {/* Progress Indicator */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-4">
          <span
            key={`num-${activeIdx}`}
            className={`text-xs font-bold tabular-nums text-ask-ink ${captionMotionClass}`}
          >
            {String(activeIdx + 1).padStart(2, "0")}
          </span>
          <div className="h-[3px] w-28 overflow-hidden rounded-full bg-[#E3DAD6] sm:w-36">
            <div
              className="h-full rounded-full bg-petrol transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${((activeIdx + 1) / count) * 100}%` }}
            />
          </div>
          <span className="text-xs font-medium tabular-nums text-ask-muted">
            {String(count).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
