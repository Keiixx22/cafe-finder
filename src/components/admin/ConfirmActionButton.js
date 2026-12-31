"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toastResult } from "@/store/admin-store";

// Ikon berdasarkan nama, agar Server Component bisa mengirim ikon tanpa
// melewatkan komponen/fungsi langsung ke Client Component.
const ICONS = {
  trash: Trash2,
  ban: Ban,
  clock: Clock,
  user: User,
  shield: ShieldCheck,
  check: Check,
  x: X,
  "check-circle": CheckCircle2,
  "rotate-ccw": RotateCcw,
};

const TONES = {
  danger: {
    icon: "bg-red-50 text-red-600",
    button: "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600",
  },
  warning: {
    icon: "bg-amber-50 text-amber-600",
    button: "bg-amber-600 text-white hover:bg-amber-700 focus-visible:outline-amber-600",
  },
  brand: {
    icon: "bg-brand-tint text-brand-deep",
    button: "bg-brand text-white hover:bg-brand-deep focus-visible:outline-brand",
  },
  success: {
    icon: "bg-emerald-50 text-emerald-600",
    button: "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:outline-emerald-600",
  },
};

/**
 * Tombol aksi dengan dialog konfirmasi.
 * `action` adalah Server Action; `payload` dikirim sebagai argumen
 * (array → di-spread,undefined → tanpa argumen).
 */
export default function ConfirmActionButton({
  action,
  payload,
  title = "Yakin ingin melanjutkan?",
  description = "Tindakan ini tidak dapat dibatalkan.",
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  tone = "danger",
  triggerLabel,
  triggerIcon,
  triggerClassName,
  successTitle,
  errorTitle,
  disabled = false,
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const confirmRef = useRef(null);
  const triggerRef = useRef(null);

  const close = useCallback(() => {
    if (isPending) return;
    setOpen(false);
    triggerRef.current?.focus?.();
  }, [isPending]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirmRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  function handleConfirm() {
    startTransition(async () => {
      try {
        let result;
        if (payload === undefined) result = await action();
        else if (Array.isArray(payload)) result = await action(...payload);
        else result = await action(payload);

        const success = toastResult(result, { successTitle, errorTitle });
        if (success) {
          setOpen(false);
          router.refresh();
        }
      } catch (error) {
        console.error("[ConfirmActionButton]", error);
        toastResult({ ok: false, error: "Terjadi kesalahan tak terduga. Coba lagi." });
      }
    });
  }

  const style = TONES[tone] || TONES.danger;
  const TriggerIcon =
    typeof triggerIcon === "string" ? ICONS[triggerIcon] || null : triggerIcon || null;

  const dialog =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[110] flex items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-dialog-title"
              aria-describedby="confirm-dialog-desc"
              className="w-full max-w-md rounded-2xl border border-line/70 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    style.icon
                  )}
                  aria-hidden="true"
                >
                  <AlertTriangle size={20} />
                </span>
                <div className="min-w-0">
                  <h2
                    id="confirm-dialog-title"
                    className="font-display text-xl font-semibold leading-snug text-ink"
                  >
                    {title}
                  </h2>
                  <p id="confirm-dialog-desc" className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {description}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={close}
                  disabled={isPending}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:bg-surface-low disabled:opacity-60"
                >
                  {cancelLabel}
                </button>
                <button
                  ref={confirmRef}
                  type="button"
                  onClick={handleConfirm}
                  disabled={isPending}
                  className={cn(
                    "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70",
                    style.button
                  )}
                >
                  {isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
                  {isPending ? "Memproses..." : confirmLabel}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        title={triggerLabel}
        aria-label={triggerLabel}
        className={cn(
          "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink-soft shadow-sm transition hover:border-ink/20 hover:bg-surface-low hover:text-ink disabled:cursor-not-allowed disabled:opacity-40",
          triggerClassName
        )}
      >
        {TriggerIcon && <TriggerIcon size={15} aria-hidden="true" />}
        {triggerLabel && <span>{triggerLabel}</span>}
      </button>
      {dialog}
    </>
  );
}
