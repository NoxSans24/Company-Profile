import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "~/components/ui/button";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Ya, Hapus",
  cancelLabel = "Batal",
  loading = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ask-ink/50 backdrop-blur-xs ask-sheet-backdrop" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-[#EAE2DE] bg-surface p-6 shadow-2xl shadow-ask-ink/15 focus:outline-none ask-sheet-panel sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EF] text-crimson">
                <AlertTriangle aria-hidden="true" className="h-5 w-5" />
              </span>
              <Dialog.Title className="font-display text-xl font-bold text-ask-ink">
                {title}
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup dialog konfirmasi"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ask-muted hover:bg-seafoam-soft hover:text-ask-ink ask-press"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-3 text-sm leading-relaxed text-ask-muted">
            {description}
          </Dialog.Description>

          <div className="mt-6 flex justify-end gap-2.5">
            <Dialog.Close asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
              >
                {cancelLabel}
              </Button>
            </Dialog.Close>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={loading}
              onClick={() => void onConfirm()}
            >
              {loading ? "Memproses..." : confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
