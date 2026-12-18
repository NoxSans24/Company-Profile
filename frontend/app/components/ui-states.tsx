import { AlertCircle, RefreshCw, SearchX } from "lucide-react";
import { Button } from "~/components/ui/button";

export function PropertyGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat daftar properti"
      className="grid grid-cols-1 gap-6 md:grid-cols-2"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-lg border border-seafoam/40 bg-surface"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-seafoam-soft" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-32 animate-pulse rounded bg-seafoam-light" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-seafoam-soft" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-seafoam-soft" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-6 w-28 animate-pulse rounded bg-seafoam-light" />
              <div className="h-11 w-28 animate-pulse rounded bg-seafoam-soft" />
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
      className="flex flex-col items-center justify-center rounded-lg border border-seafoam/50 bg-surface px-6 py-12 text-center"
    >
      <SearchX aria-hidden="true" className="mb-3 h-8 w-8 text-petrol-muted" />
      <h2 className="font-serif text-xl font-medium text-petrol">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-petrol-muted">
        {description}
      </p>
      {actionLabel && onAction ? (
        <Button
          type="button"
          variant="secondary"
          onClick={onAction}
          className="mt-5"
        >
          {actionLabel}
        </Button>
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
      className="flex flex-col items-center justify-center rounded-lg border border-crimson/30 bg-surface px-6 py-12 text-center"
    >
      <AlertCircle aria-hidden="true" className="mb-3 h-8 w-8 text-crimson" />
      <h2 className="font-serif text-xl font-medium text-petrol">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-petrol-muted">
        {message}
      </p>
      {onRetry ? (
        <Button
          type="button"
          variant="primary"
          onClick={onRetry}
          className="mt-5"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Coba Muat Ulang
        </Button>
      ) : null}
    </div>
  );
}
