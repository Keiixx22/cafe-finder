import Link from "next/link";
import {
  ArrowRight,
  Flag,
  MapPin,
  MessageSquare,
  Plus,
  Store,
  Trophy,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { REPORT_TYPE_LABEL } from "@/lib/constants";
import { formatDateTime, formatNumber, initials, truncate } from "@/lib/format";
import PageHeader from "@/components/admin/PageHeader";
import StatCard from "@/components/admin/StatCard";
import { CafeStatusDonut, ReviewsBarChart } from "@/components/admin/DashboardCharts";
import {
  ReportStatusBadge,
  ReviewStatusBadge,
} from "@/components/ui/StatusBadge";
import { StarRating } from "@/components/ui/StarRating";

export const metadata = { title: "Dashboard" };

function buildMonthlyBuckets(reviews) {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("id-ID", { month: "short" }),
      total: 0,
    });
  }
  for (const review of reviews) {
    const date = new Date(review.createdAt);
    const bucket = buckets.find((b) => b.key === `${date.getFullYear()}-${date.getMonth()}`);
    if (bucket) bucket.total += 1;
  }
  return buckets;
}

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfSixMonths = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalCafes,
    totalUsers,
    totalReviews,
    activeUsers,
    pendingReviews,
    pendingReports,
    publishedCafes,
    draftCafes,
    topCafes,
    recentReviews,
    latestReports,
    statusGroups,
    reviewDates,
  ] = await Promise.all([
    prisma.cafe.count(),
    prisma.user.count(),
    prisma.review.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.cafe.count({ where: { status: "PUBLISHED" } }),
    prisma.cafe.count({ where: { status: "DRAFT" } }),
    prisma.cafe.findMany({
      orderBy: [{ reviewCount: "desc" }, { rating: "desc" }, { createdAt: "asc" }],
      take: 5,
      select: { id: true, name: true, rating: true, reviewCount: true, status: true },
    }),
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
        cafe: { select: { name: true } },
      },
    }),
    prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
        cafe: { select: { name: true } },
      },
    }),
    prisma.cafe.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.review.findMany({
      where: { createdAt: { gte: startOfSixMonths } },
      select: { createdAt: true },
    }),
  ]);

  const statusCount = (status) =>
    statusGroups.find((group) => group.status === status)?._count._all ?? 0;

  const donutData = [
    { name: "Terbit", value: statusCount("PUBLISHED"), color: "#c2410c" },
    { name: "Draf", value: statusCount("DRAFT"), color: "#f59e0b" },
    { name: "Diarsipkan", value: statusCount("ARCHIVED"), color: "#a8a29e" },
  ];
  const monthlyReviews = buildMonthlyBuckets(reviewDates);
  const topCafe = topCafes[0] || null;

  return (
    <div>
      <PageHeader
        title="Ringkasan Dashboard"
        description="Pantau pertumbuhan cafe, pengguna, ulasan, dan laporan komunitas RuangKafe."
        actions={
          <Link
            href="/admin/cafes/create"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-[0_12px_26px_-12px_rgba(194,65,12,0.9)] transition hover:bg-brand-deep"
          >
            <Plus size={16} aria-hidden="true" />
            Tambah Cafe
          </Link>
        }
      />

      {/* ===== STATISTIK ===== */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Store}
          accent="brand"
          label="Total Cafe"
          value={formatNumber(totalCafes)}
          hint={`${publishedCafes} terbit · ${draftCafes} draf`}
        />
        <StatCard
          icon={Users}
          accent="green"
          label="Total Pengguna"
          value={formatNumber(totalUsers)}
          hint={`${activeUsers} akun aktif`}
        />
        <StatCard
          icon={MessageSquare}
          accent="amber"
          label="Total Ulasan"
          value={formatNumber(totalReviews)}
          hint={
            pendingReviews > 0
              ? `${pendingReviews} ulasan menunggu moderasi`
              : "Semua ulasan sudah dimoderasi"
          }
        />
        <StatCard
          icon={Trophy}
          accent="blue"
          label="Cafe Terpopuler"
          value={topCafe ? topCafe.name : "Belum ada"}
          title={topCafe?.name}
          valueClassName="text-[21px] leading-snug whitespace-normal line-clamp-2"
          hint={
            topCafe
              ? topCafe.reviewCount > 0
                ? `${topCafe.rating.toFixed(1)} ★ dari ${topCafe.reviewCount} ulasan`
                : "Belum memiliki ulasan"
              : "Tambahkan cafe pertama"
          }
        />
      </div>

      {/* ===== GRAFIK ===== */}
      <div className="mt-5 grid gap-4 lg:grid-cols-5">
        <section className="rounded-2xl border border-line/80 bg-white p-5 shadow-[0_10px_30px_-24px_rgba(27,28,26,0.35)] sm:p-6 lg:col-span-3">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Ulasan 6 Bulan Terakhir
              </h2>
              <p className="mt-1 text-[13px] text-ink-soft">
                Jumlah ulasan baru yang masuk setiap bulan.
              </p>
            </div>
            <span className="hidden rounded-full bg-surface-low px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft sm:inline-flex">
              {reviewDates.length} ulasan
            </span>
          </div>
          <ReviewsBarChart data={monthlyReviews} />
        </section>

        <section className="rounded-2xl border border-line/80 bg-white p-5 shadow-[0_10px_30px_-24px_rgba(27,28,26,0.35)] sm:p-6 lg:col-span-2">
          <div className="mb-4">
            <h2 className="font-display text-xl font-semibold text-ink">Status Cafe</h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              Distribusi cafe berdasarkan status publikasinya.
            </p>
          </div>
          <CafeStatusDonut data={donutData} />
        </section>
      </div>

      {/* ===== AKTIVITAS TERBARU ===== */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line/80 bg-white shadow-[0_10px_30px_-24px_rgba(27,28,26,0.35)]">
          <div className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Ulasan Terbaru</h2>
              <p className="mt-0.5 text-[13px] text-ink-soft">
                {pendingReviews > 0
                  ? `${pendingReviews} ulasan perlu ditinjau`
                  : "Tidak ada ulasan yang menunggu"}
              </p>
            </div>
            <Link
              href="/admin/reviews"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand transition hover:text-brand-deep"
            >
              Semua ulasan
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {recentReviews.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-ink-soft">
              Belum ada ulasan yang masuk.
            </p>
          ) : (
            <ul className="divide-y divide-line/60">
              {recentReviews.map((review) => {
                const userName = review.user?.name || review.user?.email || "Pengguna";
                return (
                  <li key={review.id} className="flex gap-3 px-5 py-3.5 sm:px-6">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-mid text-[11px] font-bold text-ink-soft">
                      {initials(userName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="truncate text-sm font-semibold text-ink">{userName}</p>
                        <span className="text-xs text-ink-soft/60">di</span>
                        <p className="truncate text-xs font-semibold text-ink-warm">
                          {review.cafe?.name || "Cafe dihapus"}
                        </p>
                        <ReviewStatusBadge status={review.status} />
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <StarRating value={review.rating} size={12} />
                        <span className="text-[11px] text-ink-soft/70">
                          {formatDateTime(review.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                        {truncate(review.comment, 90)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line/80 bg-white shadow-[0_10px_30px_-24px_rgba(27,28,26,0.35)]">
          <div className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Laporan Terbaru</h2>
              <p className="mt-0.5 text-[13px] text-ink-soft">
                {pendingReports > 0
                  ? `${pendingReports} laporan berstatus pending`
                  : "Semua laporan sudah ditangani"}
              </p>
            </div>
            <Link
              href="/admin/reports"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand transition hover:text-brand-deep"
            >
              Semua laporan
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {latestReports.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-ink-soft">
              Belum ada laporan dari pengguna.
            </p>
          ) : (
            <ul className="divide-y divide-line/60">
              {latestReports.map((report) => (
                <li key={report.id} className="flex gap-3 px-5 py-3.5 sm:px-6">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <Flag size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-semibold text-ink">
                        {REPORT_TYPE_LABEL[report.type] || report.type}
                      </p>
                      <ReportStatusBadge status={report.status} />
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-soft">
                      <MapPin size={12} className="shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-ink-warm">
                        {report.cafe?.name || "Cafe dihapus"}
                      </span>
                      <span className="text-ink-soft/60">·</span>
                      <span>oleh {report.user?.name || report.user?.email || "Pengguna"}</span>
                      <span className="text-ink-soft/60">·</span>
                      <span>{formatDateTime(report.createdAt)}</span>
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                      {truncate(report.description, 95)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
