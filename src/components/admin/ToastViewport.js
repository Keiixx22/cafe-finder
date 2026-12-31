"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useAdminStore } from "@/store/admin-store";

const STYLES = {
  success: {
    icon: CheckCircle2,
    iconClass: "text-emerald-600",
    barClass: "bg-emerald-500",
  },
  error: {
    icon: AlertCircle,
    iconClass: "text-red-600",
    barClass: "bg-red-500",
  },
  info: {
    icon: Info,
    iconClass: "text-sky-600",
    barClass: "bg-sky-500",
  },
};

/** Menampilkan toast global (Zustand) di pojok kanan bawah. */
export default function ToastViewport() {
  const toasts = useAdminStore((state) => state.toasts);
  const dismissToast = useAdminStore((state) => state.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className="toast-enter pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border border-line/80 bg-white p-4 pr-10 shadow-[0_18px_45px_-18px_rgba(27,28,26,0.45)]"
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${style.barClass}`} aria-hidden="true" />
            <Icon size={19} className={`mt-0.5 shrink-0 ${style.iconClass}`} aria-hidden="true" />
            <div className="min-w-0">
              {toast.title && (
                <p className="text-sm font-semibold text-ink">{toast.title}</p>
              )}
              {toast.message && (
                <p className="mt-0.5 break-words text-[13px] leading-relaxed text-ink-soft">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-ink-soft/60 transition hover:bg-surface-low hover:text-ink"
              aria-label="Tutup notifikasi"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
