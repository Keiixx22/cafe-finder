import { cn } from "@/lib/utils";

const ACCENTS = {
  brand: "bg-brand-tint/70 text-brand-deep",
  amber: "bg-amber-50 text-amber-700",
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-sky-50 text-sky-700",
};

/** Card ringkasan statistik untuk dashboard admin. */
export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = "brand",
  footer,
  valueClassName,
  title,
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-line/80 bg-white p-5 shadow-[0_10px_30px_-22px_rgba(27,28,26,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(27,28,26,0.4)]"
      title={title}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft/75">
            {label}
          </p>
          <p
            className={cn(
              "mt-2 truncate font-display font-semibold leading-none tracking-tight text-ink",
              valueClassName || "text-[34px]"
            )}
          >
            {value}
          </p>
          {hint && <p className="mt-2 text-[13px] leading-snug text-ink-soft">{hint}</p>}
        </div>
        {Icon && (
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              ACCENTS[accent] || ACCENTS.brand
            )}
            aria-hidden="true"
          >
            <Icon size={20} />
          </span>
        )}
      </div>
      {footer && <div className="mt-3.5 border-t border-line/70 pt-3">{footer}</div>}
    </div>
  );
}
