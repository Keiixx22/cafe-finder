import Link from "next/link";
import { MessageSquare, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PAGE_SIZE, REVIEW_STATUS_LABEL } from "@/lib/constants";
import { firstParam, getPagination, parsePage } from "@/lib/search-params";
import { formatDateTime, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Pagination from "@/components/admin/Pagination";
import ReviewRowActions from "@/components/admin/ReviewRowActions";
import { ReviewStatusBadge } from "@/components/ui/StatusBadge";
import { StarRating } from "@/components/ui/StarRating";

export const metadata = { title: "Reviews" };

const TABS = [
  { key: "ALL", label: "Semua" },
  { key: "PENDING", label: REVIEW_STATUS_LABEL.PENDING },
  { key: "APPROVED", label: REVIEW_STATUS_LABEL.APPROVED },
  { key: "REJECTED", label: REVIEW_STATUS_LABEL.REJECTED },
];
const STATUS_KEYS = ["PENDING", "APPROVED", "REJECTED"];

export default async function AdminReviewsPage({ searchParams }) {
  const params = (await searchParams) || {};
  const requestedStatus = firstParam(params.status).toUpperCase();
  const activeTab = STATUS_KEYS.includes(requestedStatus) ? requestedStatus : "ALL";
  const requestedPage = parsePage(params.page);

  const where = activeTab === "ALL" ? {} : { status: activeTab };

  const [total, statusGroups] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const statusCount = (status) =>
    statusGroups.find((group) => group.status === status)?._count._all ?? 0;
  const counts = {
    ALL: statusGroups.reduce((sum, group) => sum + group._count._all, 0),
    PENDING: statusCount("PENDING"),
    APPROVED: statusCount("APPROVED"),
    REJECTED: statusCount("REJECTED"),
  };

  const { page, totalPages, skip, from, to } = getPagination(
    total,
    requestedPage,
    PAGE_SIZE.reviews
  );

  const reviews = await prisma.review.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
    skip,
    take: PAGE_SIZE.reviews,
    include: {
      cafe: { select: { id: true, name: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Moderasi Ulasan"
        description="Setujui ulasan yang layak tampil, tolak yang melanggar, atau hapus permanen. Rating cafe dihitung ulang otomatis dari ulasan yang disetujui."
      />

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_12px_36px_-26px_rgba(27,28,26,0.4)]">
        {/* Tab filter status */}
        <div className="flex flex-col gap-3 border-b border-line/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter status ulasan">
            {TABS.map((tab) => {
              const active = tab.key === activeTab;
              const href =
                tab.key === "ALL"
                  ? "/admin/reviews"
                  : `/admin/reviews?status=${tab.key.toLowerCase()}`;
              return (
                <Link
                  key={tab.key}
                  href={href}
                  role="tab"
                  aria-selected={active}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-[13px] font-semibold transition",
                    active
                      ? "bg-ink text-white shadow-sm"
                      : "bg-surface-low text-ink-soft hover:bg-surface-mid hover:text-ink"
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                      active ? "bg-white/20 text-white" : "bg-white text-ink-soft"
                    )}
                  >
                    {counts[tab.key]}
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="text-xs text-ink-soft">
            {counts.PENDING > 0 ? (
              <>
                <span className="font-semibold text-amber-700">{counts.PENDING} ulasan</span>{" "}
                menunggu moderasi
              </>
            ) : (
              "Semua ulasan sudah dimoderasi"
            )}
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-low text-ink-soft/70">
              <MessageSquare size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">
              {activeTab === "ALL" ? "Belum ada ulasan" : "Tidak ada ulasan di kategori ini"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
              {activeTab === "ALL"
                ? "Ulasan dari pengguna akan muncul di sini untuk dimoderasi."
                : "Coba pilih tab status lain untuk melihat ulasan lainnya."}
            </p>
            {activeTab !== "ALL" && (
              <Link
                href="/admin/reviews"
                className="mt-5 inline-flex h-10 items-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
              >
                Lihat semua ulasan
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line/70 bg-surface-low/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/80">
                  <th scope="col" className="px-6 py-3.5">
                    Cafe
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Pengguna
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Rating
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Komentar
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {reviews.map((review) => {
                  const userName = review.user?.name || review.user?.email || "Pengguna";
                  const cafeName = review.cafe?.name || "Cafe dihapus";
                  return (
                    <tr key={review.id} className="align-top transition hover:bg-surface-low/40">
                      <td className="px-6 py-4">
                        <p className="max-w-[190px] text-sm font-semibold leading-snug text-ink">
                          {cafeName}
                        </p>
                        <p className="mt-1 text-[11px] text-ink-soft/65">
                          {formatDateTime(review.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-mid text-[10px] font-bold text-ink-soft">
                            {initials(userName)}
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[150px] truncate text-[13px] font-semibold text-ink">
                              {userName}
                            </p>
                            <p className="max-w-[150px] truncate text-[11px] text-ink-soft">
                              {review.user?.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="flex items-center gap-1 text-sm font-semibold text-ink">
                          <Star size={14} className="fill-amber text-amber" aria-hidden="true" />
                          {review.rating}/5
                        </p>
                        <div className="mt-1">
                          <StarRating value={review.rating} size={11} />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="max-w-[300px] whitespace-normal break-words text-[13px] leading-relaxed text-ink-soft">
                          {review.comment}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <ReviewStatusBadge status={review.status} />
                      </td>
                      <td className="px-6 py-4">
                        <ReviewRowActions
                          reviewId={review.id}
                          status={review.status}
                          cafeName={cafeName}
                          userName={userName}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          from={from}
          to={to}
          basePath="/admin/reviews"
          query={{ status: activeTab === "ALL" ? "" : activeTab.toLowerCase() }}
        />
      </div>
    </div>
  );
}
