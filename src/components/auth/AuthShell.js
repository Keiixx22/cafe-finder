import Link from "next/link";
import { Coffee } from "lucide-react";

/** Kerangka halaman auth: kartu di tengah layar dengan latar hangat & shadow lembut. */
export default function AuthShell({ children, footer }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-surface-low px-4 py-10 sm:px-6">
      {/* Dekorasi latar */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60rem 32rem at 8% -8%, rgba(194,65,12,0.12), transparent 60%), radial-gradient(48rem 28rem at 105% 108%, rgba(245,158,11,0.14), transparent 60%), radial-gradient(36rem 24rem at 85% 0%, rgba(255,219,208,0.55), transparent 65%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(98,93,91,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(98,93,91,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mx-auto mb-7 flex w-fit items-center gap-3 rounded-2xl px-2 py-1"
          aria-label="RuangKafe — kembali ke beranda"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-[0_14px_30px_-12px_rgba(194,65,12,0.9)]">
            <Coffee size={22} aria-hidden="true" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[26px] font-semibold tracking-tight text-ink">
              RuangKafe
            </span>
            <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-soft/80">
              Cafe Finder Surakarta
            </span>
          </span>
        </Link>

        <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-[0_28px_80px_-32px_rgba(89,65,58,0.45)] backdrop-blur-sm sm:p-8">
          {children}
        </div>

        <div className="mt-6 text-center text-xs leading-relaxed text-ink-soft">
          {footer ?? (
            <>
              © {new Date().getFullYear()} RuangKafe ·{" "}
              <Link href="/" className="font-semibold text-ink-warm transition hover:text-brand">
                Kembali ke beranda
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
