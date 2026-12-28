import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface SlidingTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

export function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  className = "",
}: SlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const [canAnimate, setCanAnimate] = useState(false);

  const optionsKey = options.map((opt) => `${opt.id}:${opt.label}`).join("|");

  const measure = useCallback(() => {
    const activeBtn = buttonRefs.current[value];
    const container = containerRef.current;
    if (!activeBtn || !container) return;

    const left = activeBtn.offsetLeft;
    const width = activeBtn.offsetWidth;
    if (width <= 0) return;

    setIndicator({
      left,
      width,
      ready: true,
    });
  }, [value]);

  useLayoutEffect(() => {
    measure();
    const raf = window.requestAnimationFrame(measure);
    return () => window.cancelAnimationFrame(raf);
  }, [measure, optionsKey]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      if (containerRef.current) observer.observe(containerRef.current);
      const activeBtn = buttonRefs.current[value];
      if (activeBtn) observer.observe(activeBtn);
    }
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(measure);
    }
    return () => {
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [measure, value, optionsKey]);

  useEffect(() => {
    if (!indicator.ready || canAnimate) return;
    const raf = window.requestAnimationFrame(() => setCanAnimate(true));
    return () => window.cancelAnimationFrame(raf);
  }, [indicator.ready, canAnimate]);

  const padClass =
    size === "sm"
      ? "min-h-10 px-3 py-2 text-xs"
      : "min-h-11 px-3 sm:px-5 py-2.5 text-xs sm:text-[13px]";

  const pillReady = indicator.ready && indicator.width > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.id === value);
    if (idx < 0 || options.length < 2) return;
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = options.length - 1;
    if (nextIdx < 0) return;
    e.preventDefault();
    const nextOpt = options[nextIdx];
    onChange(nextOpt.id);
    const btn = buttonRefs.current[nextOpt.id];
    btn?.focus();
    btn?.scrollIntoView({ behavior: "auto", inline: "nearest", block: "nearest" });
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`relative inline-flex w-max max-w-none flex-nowrap items-center gap-0.5 rounded-full border border-ask-ink/10 bg-surface/90 p-1.5 shadow-[inset_0_1px_2px_rgba(24,41,47,0.05),0_8px_24px_-18px_rgba(24,41,47,0.28)] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 left-0 top-1.5 overflow-hidden rounded-full bg-gradient-to-br from-petrol-dark via-[#265D6F] to-ask-ink shadow-[0_6px_16px_-6px_rgba(24,41,47,0.5)] ${
          canAnimate
            ? "transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            : ""
        }`}
        style={{
          width: `${indicator.width}px`,
          transform: `translate3d(${indicator.left}px, 0, 0)`,
          opacity: pillReady ? 1 : 0,
        }}
      >
        <span className="absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-seafoam/70 to-transparent" />
      </span>

      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              buttonRefs.current[opt.id] = el;
            }}
            type="button"
            role="tab"
            tabIndex={active ? 0 : -1}
            aria-selected={active}
            onClick={() => {
              onChange(opt.id);
              buttonRefs.current[opt.id]?.scrollIntoView({
                behavior: "auto",
                inline: "nearest",
                block: "nearest",
              });
            }}
            className={`relative z-10 inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-semibold tracking-[0.01em] transition-colors duration-200 ask-press ${padClass} ${
              active
                ? pillReady
                  ? "text-white"
                  : "bg-gradient-to-br from-petrol-dark via-[#265D6F] to-ask-ink text-white"
                : "text-ask-muted hover:text-ask-ink"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
