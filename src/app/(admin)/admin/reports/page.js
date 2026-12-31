import Link from "next/link";
import { Flag, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PAGE_SIZE, REPORT_TYPE_LABEL } from "@/lib/constants";
import { firstParam, getPagination, parsePage } from "@/lib/search-params";
import { formatDateTime, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Pagination from "@/components/admin/Pagination";
import ReportRowActions from "@/components/admin/ReportRowActions";
import { ReportStatusBadge } from "@/components/ui/StatusBadge";

export const metadata = { title: "Reports" };

const TABS = [
  { key: "ALL", label: "Semua" },
  { key: "PENDING", label: "Pending" },
  { key: "RESOLVED", label: "Resolved" },
];
const STATUS_KEYS = ["PENDING", "RESOLVED"];

export default async function AdminReportsPage({ searchParams }) {
  const params = (await searchParams) || {};
  const requestedStatus = firstParam(params.status).toUpperCase();
  const activeTab = STATUS_KEYS.includes(requestedStatus) ? requestedStatus : "ALL";
  const requestedPage = parsePage(params.page);

  const where = activeTab === "ALL" ? {} : { status: activeTab };

  const [total, pendingCount, resolvedCount] = await Promise.all([
    prisma.report.count({ where }),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.report.count({ where: { status: "RESOLVED" } }),
  ]);
  const counts = { ALL: pendingCount + resolvedCount, PENDING: pendingCount, RESOLVED: resolvedCount };

  const { page, totalPages, skip, from, to } = getPagination(
    total,
    requestedPage,
    PAGE_SIZE.reports
  );

  const reports = await prisma.report.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
    skip,
    take: PAGE_SIZE.reports,
    include: {
      cafe: { select: { id: true, name: true, address: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Laporan Pengguna"
        description="Tinjau laporan komunitas tentang informasi cafe yang keliru, lokasi tidak tepat, atau cafe yang tutup, lalu tandai selesai setelah ditangani."
      />

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_12px_36px_-26px_rgba(27,28,26,0.4)]">
        <div className="flex flex-col gap-3 border-b border-line/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter status laporan">
            {TABS.map((tab) => {
              const active = tab.key === activeTab;
              const href =
                tab.key === "ALL"
                  ? "/admin/reports"
                  : `/admin/reports?status=${tab.key.toLowerCase()}`;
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
            {pendingCount > 0 ? (
              <>
                <span className="font-semibold text-amber-700">{pendingCount} laporan</span>{" "}
                menunggu tindak lanjut
              </>
            ) : (
              "Tidak ada laporan pending"
            )}
          </p>
        </div>

        {reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-low text-ink-soft/70">
              <Flag size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">
              {activeTab === "ALL" ? "Belum ada laporan" : "Tidak ada laporan di kategori ini"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
              {activeTab === "ALL"
                ? "Laporan dari pengguna tentang kondisi atau informasi cafe akan muncul di sini."
                : "Coba pilih tab status lain untuk melihat laporan lainnya."}
            </p>
            {activeTab !== "ALL" && (
              <Link
                href="/admin/reports"
                className="mt-5 inline-flex h-10 items-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
              >
                Lihat semua laporan
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line/70 bg-surface-low/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/80">
                  <th scope="col" className="px-6 py-3.5">
                    Jenis Laporan &amp; Keterangan
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Cafe Terkait
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Pelapor
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Tanggal
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {reports.map((report) => {
                  const reporterName =
                    report.user?.name || report.user?.email || "Pengguna";
                  const cafeName = report.cafe?.name || "Cafe dihapus";
                  return (
                    <tr key={report.id} className="align-top transition hover:bg-surface-low/40">
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-ink">
                          {REPORT_TYPE_LABEL[report.type] || report.type}
                        </p>
                        <p className="mt-1 max-w-[320px] whitespace-normal break-words text-[13px] leading-relaxed text-ink-soft">
                          {report.description}
                        </p>
                        {report.adminNote && (
                          <p className="mt-2 max-w-[320px] rounded-lg bg-surface-low px-2.5 py-1.5 text-xs leading-relaxed text-ink-soft">
                            <span className="font-semibold text-ink">Catatan admin: </span>
                            {report.adminNote}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <p className="max-w-[190px] text-[13px] font-semibold leading-snug text-ink">
                          {cafeName}
                        </p>
                        {report.cafe?.address && (
                          <p className="mt-1 flex max-w-[200px] items-start gap-1 text-[11px] leading-relaxed text-ink-soft/75">
                            <MapPin size={11} className="mt-0.5 shrink-0" aria-hidden="true" />
                            <span className="line-clamp-2">{report.cafe.address}</span>
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-mid text-[10px] font-bold text-ink-soft">
                            {initials(reporterName)}
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[140px] truncate text-[13px] font-semibold text-ink">
                              {reporterName}
                            </p>
                            <p className="max-w-[140px] truncate text-[11px] text-ink-soft">
                              {report.user?.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <ReportStatusBadge status={report.status} />
                      </td>
                      <td className="px-4 py-4">
                        <p className="whitespace-nowrap text-xs text-ink-soft">
                          {formatDateTime(report.createdAt)}
                        </p>
                        {report.resolvedAt && (
                          <p className="mt-0.5 whitespace-nowrap text-[11px] text-ink-soft/65">
                            Selesai {formatDateTime(report.resolvedAt)}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <ReportRowActions
                          reportId={report.id}
                          status={report.status}
                          cafeName={cafeName}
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
          basePath="/admin/reports"
          query={{ status: activeTab === "ALL" ? "" : activeTab.toLowerCase() }}
        />
      </div>
    </div>
  );
}
