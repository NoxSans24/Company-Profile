import { AlertCircle, RefreshCw, SearchX } from "lucide-react";

export function PropertyGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat daftar properti"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-[22px] border border-[#EAE2DE] bg-surface p-2.5"
        >
          <div className="aspect-[4/3] w-full animate-pulse rounded-[16px] bg-seafoam-soft" />
          <div className="space-y-3 px-2 pb-2 pt-4">
            <div className="h-3 w-28 animate-pulse rounded-full bg-seafoam-light" />
            <div className="h-5 w-4/5 animate-pulse rounded-full bg-seafoam-soft" />
            <div className="flex items-center justify-between border-t border-[#F0EAE7] pt-3">
              <div className="h-3 w-24 animate-pulse rounded-full bg-seafoam-soft" />
              <div className="h-5 w-24 animate-pulse rounded-full bg-seafoam-light" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-[28px] border border-[#EAE2DE] bg-surface px-6 py-14 text-center ask-page-enter"
    >
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-seafoam-soft text-petrol">
        <SearchX aria-hidden="true" className="h-6 w-6" />
      </span>
      <h2 className="font-display text-2xl font-bold text-ask-ink">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ask-muted">
        {description}
      </p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-ask-ink px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-petrol-dark ask-press"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Gagal Memuat Data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[28px] border border-crimson/30 bg-surface px-6 py-14 text-center ask-page-enter"
    >
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0EF] text-crimson">
        <AlertCircle aria-hidden="true" className="h-6 w-6" />
      </span>
      <h2 className="font-display text-2xl font-bold text-ask-ink">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ask-muted">
        {message}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-crimson px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-crimson-hover ask-press"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Coba Muat Ulang
        </button>
      ) : null}
    </div>
  );
}
