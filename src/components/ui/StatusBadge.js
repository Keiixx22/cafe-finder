import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  neutral: "bg-surface-mid text-ink-soft ring-line",
  brand: "bg-brand-tint/60 text-brand-deep ring-brand/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

/** Badge status kecil dengan warna lembut + ring. */
export function StatusBadge({ tone = "neutral", children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        TONES[tone] || TONES.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}

export function CafeStatusBadge({ status }) {
  const map = {
    PUBLISHED: { tone: "green", label: "Terbit" },
    DRAFT: { tone: "amber", label: "Draf" },
    ARCHIVED: { tone: "neutral", label: "Diarsipkan" },
  };
  const item = map[status] || { tone: "neutral", label: status || "—" };
  return (
    <StatusBadge tone={item.tone}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {item.label}
    </StatusBadge>
  );
}

export function UserStatusBadge({ status }) {
  const map = {
    ACTIVE: { tone: "green", label: "Aktif" },
    SUSPENDED: { tone: "amber", label: "Ditangguhkan" },
    BANNED: { tone: "red", label: "Diblokir" },
  };
  const item = map[status] || { tone: "neutral", label: status || "—" };
  return (
    <StatusBadge tone={item.tone}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {item.label}
    </StatusBadge>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = role === "ADMIN";
  return (
    <StatusBadge tone={isAdmin ? "brand" : "neutral"}>
      {isAdmin && <span aria-hidden="true">★</span>}
      {isAdmin ? "Admin" : "User"}
    </StatusBadge>
  );
}

export function ReviewStatusBadge({ status }) {
  const map = {
    PENDING: { tone: "amber", label: "Menunggu" },
    APPROVED: { tone: "green", label: "Disetujui" },
    REJECTED: { tone: "red", label: "Ditolak" },
  };
  const item = map[status] || { tone: "neutral", label: status || "—" };
  return (
    <StatusBadge tone={item.tone}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {item.label}
    </StatusBadge>
  );
}

export function ReportStatusBadge({ status }) {
  const isResolved = status === "RESOLVED";
  return (
    <StatusBadge tone={isResolved ? "green" : "amber"}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {isResolved ? "Resolved" : "Pending"}
    </StatusBadge>
  );
}
