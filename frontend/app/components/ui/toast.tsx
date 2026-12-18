import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev.slice(-2), { id, message, variant }]);
      setTimeout(() => {
        dismiss(id);
      }, 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 top-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      >
        <AnimatePresence>
          {items.map((item) => {
            const Icon =
              item.variant === "error"
                ? AlertCircle
                : item.variant === "info"
                  ? Info
                  : CheckCircle2;
            const styles =
              item.variant === "error"
                ? "border-crimson/40 bg-surface text-crimson"
                : item.variant === "info"
                  ? "border-seafoam bg-surface text-petrol"
                  : "border-seafoam bg-seafoam-soft text-petrol";
            return (
              <motion.div
                key={item.id}
                role={item.variant === "error" ? "alert" : "status"}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs font-semibold shadow-lg ${styles}`}
              >
                <div className="flex items-center gap-2">
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{item.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Tutup notifikasi"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded hover:bg-black/5"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
