import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildPageList } from "@/lib/search-params";
import { toQueryString } from "@/lib/utils";
import { cn } from "@/lib/utils";

/** Pagination berbasis <Link> (Server Component) dengan query tambahan tetap terbawa. */
export default function Pagination({
  page,
  totalPages,
  total,
  from,
  to,
  basePath,
  query = {},
}) {
  if (total === 0) return null;

  function hrefFor(targetPage) {
    const suffix = toQueryString({ ...query, page: targetPage > 1 ? targetPage : "" });
    return `${basePath}${suffix}`;
  }

  const pages = buildPageList(page, totalPages);
  const baseButton =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-semibold transition";

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line/80 px-4 py-4 sm:flex-row sm:px-6">
      <p className="text-xs text-ink-soft">
        Menampilkan <span className="font-semibold text-ink">{from}</span>–
        <span className="font-semibold text-ink">{to}</span> dari{" "}
        <span className="font-semibold text-ink">{total}</span> data
      </p>

      <nav aria-label="Navigasi halaman" className="flex items-center gap-1">
        {page > 1 ? (
          <Link
            href={hrefFor(page - 1)}
            className={cn(baseButton, "border border-line bg-white text-ink hover:bg-surface-low")}
            aria-label="Halaman sebelumnya"
            rel="prev"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="ml-0.5 hidden sm:inline">Sebelumnya</span>
          </Link>
        ) : (
          <span
            className={cn(baseButton, "cursor-not-allowed border border-line/60 text-ink-soft/40")}
            aria-disabled="true"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="ml-0.5 hidden sm:inline">Sebelumnya</span>
          </span>
        )}

        <div className="mx-1 hidden items-center gap-1 sm:flex">
          {pages.map((item) =>
            typeof item === "number" ? (
              <Link
                key={item}
                href={hrefFor(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Halaman ${item}`}
                className={cn(
                  baseButton,
                  item === page
                    ? "bg-brand text-white shadow-sm"
                    : "text-ink-soft hover:bg-surface-low hover:text-ink"
                )}
              >
                {item}
              </Link>
            ) : (
              <span key={item} className="px-1 text-sm text-ink-soft/60" aria-hidden="true">
                …
              </span>
            )
          )}
        </div>

        <span className="px-2 text-xs font-semibold text-ink-soft sm:hidden">
          {page} / {totalPages}
        </span>

        {page < totalPages ? (
          <Link
            href={hrefFor(page + 1)}
            className={cn(baseButton, "border border-line bg-white text-ink hover:bg-surface-low")}
            aria-label="Halaman berikutnya"
            rel="next"
          >
            <span className="mr-0.5 hidden sm:inline">Berikutnya</span>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <span
            className={cn(baseButton, "cursor-not-allowed border border-line/60 text-ink-soft/40")}
            aria-disabled="true"
          >
            <span className="mr-0.5 hidden sm:inline">Berikutnya</span>
            <ChevronRight size={16} aria-hidden="true" />
          </span>
        )}
      </nav>
    </div>
  );
}
