import Link from "next/link";
import Image from "next/image";
import { Coffee, Pencil, Plus, Search, Star, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PAGE_SIZE } from "@/lib/constants";
import { firstParam, getPagination, parsePage } from "@/lib/search-params";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/admin/PageHeader";
import Pagination from "@/components/admin/Pagination";
import ConfirmActionButton from "@/components/admin/ConfirmActionButton";
import { CafeStatusBadge } from "@/components/ui/StatusBadge";
import { deleteCafe } from "@/actions/cafe-actions";

export const metadata = { title: "Cafes" };

export default async function AdminCafesPage({ searchParams }) {
  const params = (await searchParams) || {};
  const q = firstParam(params.q).trim().slice(0, 100);
  const requestedPage = parsePage(params.page);

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { address: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const total = await prisma.cafe.count({ where });
  const { page, totalPages, skip, from, to } = getPagination(
    total,
    requestedPage,
    PAGE_SIZE.cafes
  );

  const cafes = await prisma.cafe.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    skip,
    take: PAGE_SIZE.cafes,
    include: { _count: { select: { reviews: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Kelola Cafe"
        description="Tambah, ubah, dan hapus data cafe yang tampil di RuangKafe."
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

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_12px_36px_-26px_rgba(27,28,26,0.4)]">
        {/* Toolbar: pencarian */}
        <div className="flex flex-col gap-3 border-b border-line/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <form action="/admin/cafes" method="get" role="search" className="flex w-full gap-2 sm:max-w-md">
            <label htmlFor="cafe-search" className="sr-only">
              Cari cafe berdasarkan nama atau alamat
            </label>
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/55"
                aria-hidden="true"
              />
              <input
                id="cafe-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Cari nama atau alamat cafe..."
                className="h-10 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-sm text-ink shadow-sm outline-none transition placeholder:text-ink-soft/50 focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white transition hover:bg-dark"
            >
              Cari
            </button>
            {q && (
              <Link
                href="/admin/cafes"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line text-ink-soft transition hover:bg-surface-low hover:text-ink"
                aria-label="Hapus pencarian"
                title="Reset pencarian"
              >
                <X size={16} aria-hidden="true" />
              </Link>
            )}
          </form>
          <p className="text-xs text-ink-soft">
            {q ? (
              <>
                Hasil pencarian untuk <span className="font-semibold text-ink">“{q}”</span>:{" "}
                {total} cafe
              </>
            ) : (
              <>Total {total} cafe terdaftar</>
            )}
          </p>
        </div>

        {cafes.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-low text-ink-soft/70">
              <Coffee size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">
              {q ? "Cafe tidak ditemukan" : "Belum ada cafe"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
              {q
                ? "Coba kata kunci lain atau reset pencarian untuk melihat semua cafe."
                : "Tambahkan cafe pertama agar dapat dikelola dan dimoderasi ulasannya."}
            </p>
            {q ? (
              <Link
                href="/admin/cafes"
                className="mt-5 inline-flex h-10 items-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
              >
                Reset pencarian
              </Link>
            ) : (
              <Link
                href="/admin/cafes/create"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-deep"
              >
                <Plus size={16} aria-hidden="true" />
                Tambah Cafe
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line/70 bg-surface-low/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/80">
                  <th scope="col" className="px-6 py-3.5">
                    Nama Cafe
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Alamat
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Rating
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
                {cafes.map((cafe) => (
                  <tr key={cafe.id} className="align-middle transition hover:bg-surface-low/40">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {cafe.image ? (
                          <Image
                            src={cafe.image}
                            alt={`Foto ${cafe.name}`}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-xl border border-line/70 object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-low text-ink-soft/60">
                            <Coffee size={19} aria-hidden="true" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate text-sm font-semibold text-ink" title={cafe.name}>
                            {cafe.name}
                          </p>
                          <p className="mt-0.5 max-w-[240px] truncate text-xs text-ink-soft/75" title={cafe.openingHours}>
                            {cafe.openingHours}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="max-w-[280px] text-[13px] leading-relaxed text-ink-soft" title={cafe.address}>
                        {cafe.address.length > 88 ? `${cafe.address.slice(0, 86)}…` : cafe.address}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-soft/65">
                        Diperbarui {formatDate(cafe.updatedAt)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {cafe.reviewCount > 0 ? (
                        <div>
                          <p className="flex items-center gap-1 text-sm font-semibold text-ink">
                            <Star size={14} className="fill-amber text-amber" aria-hidden="true" />
                            {cafe.rating.toFixed(1)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-soft/75">
                            {cafe.reviewCount} ulasan disetujui
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-ink-soft/70">
                          Belum ada
                          {cafe._count.reviews > 0 ? ` · ${cafe._count.reviews} menunggu` : ""}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <CafeStatusBadge status={cafe.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/cafes/${cafe.id}/edit`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink-soft shadow-sm transition hover:border-ink/20 hover:bg-surface-low hover:text-ink"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          Edit
                        </Link>
                        <ConfirmActionButton
                          action={deleteCafe}
                          payload={cafe.id}
                          title={`Hapus "${cafe.name}"?`}
                          description="Cafe beserta seluruh ulasan dan laporan terkait akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
                          confirmLabel="Hapus Cafe"
                          successTitle="Cafe dihapus"
                          errorTitle="Gagal menghapus cafe"
                          triggerLabel="Hapus"
                          triggerIcon="trash"
                          triggerClassName="hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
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
          basePath="/admin/cafes"
          query={{ q }}
        />
      </div>
    </div>
  );
}
