import Link from "next/link";
import { Search, UserRound, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PAGE_SIZE } from "@/lib/constants";
import { firstParam, getPagination, parsePage } from "@/lib/search-params";
import { formatDate, initials } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth-guard";
import PageHeader from "@/components/admin/PageHeader";
import Pagination from "@/components/admin/Pagination";
import UserRowActions from "@/components/admin/UserRowActions";
import { RoleBadge, UserStatusBadge } from "@/components/ui/StatusBadge";

export const metadata = { title: "Users" };

export default async function AdminUsersPage({ searchParams }) {
  const params = (await searchParams) || {};
  const q = firstParam(params.q).trim().slice(0, 100);
  const requestedPage = parsePage(params.page);

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [{ user: currentAdmin }, total] = await Promise.all([
    getCurrentUser(),
    prisma.user.count({ where }),
  ]);

  const { page, totalPages, skip, from, to } = getPagination(
    total,
    requestedPage,
    PAGE_SIZE.users
  );

  const users = await prisma.user.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
    skip,
    take: PAGE_SIZE.users,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      _count: { select: { reviews: true, reports: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Kelola Pengguna"
        description="Lihat daftar akun, atur role admin, serta tangguhkan atau blokir akun yang melanggar."
      />

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_12px_36px_-26px_rgba(27,28,26,0.4)]">
        <div className="flex flex-col gap-3 border-b border-line/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <form action="/admin/users" method="get" role="search" className="flex w-full gap-2 sm:max-w-md">
            <label htmlFor="user-search" className="sr-only">
              Cari user berdasarkan nama atau email
            </label>
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/55"
                aria-hidden="true"
              />
              <input
                id="user-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Cari nama atau email..."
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
                href="/admin/users"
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
                Hasil untuk <span className="font-semibold text-ink">“{q}”</span>: {total} pengguna
              </>
            ) : (
              <>Total {total} pengguna terdaftar</>
            )}
          </p>
        </div>

        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-low text-ink-soft/70">
              <UserRound size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">
              Pengguna tidak ditemukan
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
              {q
                ? "Tidak ada nama atau email yang cocok dengan pencarianmu."
                : "Belum ada pengguna yang terdaftar."}
            </p>
            {q && (
              <Link
                href="/admin/users"
                className="mt-5 inline-flex h-10 items-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
              >
                Reset pencarian
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line/70 bg-surface-low/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/80">
                  <th scope="col" className="px-6 py-3.5">
                    Pengguna
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Aktivitas
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {users.map((user) => {
                  const displayName = user.name || "Tanpa nama";
                  return (
                    <tr key={user.id} className="align-middle transition hover:bg-surface-low/40">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-mid text-xs font-bold text-ink-soft">
                            {initials(displayName)}
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                              <span className="max-w-[190px] truncate">{displayName}</span>
                              {user.id === currentAdmin?.id && (
                                <span className="rounded-full bg-brand-tint/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-deep">
                                  Anda
                                </span>
                              )}
                            </p>
                            <p className="max-w-[240px] truncate text-xs text-ink-soft" title={user.email}>
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-4">
                        <UserStatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-[13px] text-ink-soft">
                          <span className="font-semibold text-ink">{user._count.reviews}</span> ulasan ·{" "}
                          <span className="font-semibold text-ink">{user._count.reports}</span> laporan
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-soft/65">
                          Bergabung {formatDate(user.createdAt)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <UserRowActions user={user} currentAdminId={currentAdmin?.id} />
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
          basePath="/admin/users"
          query={{ q }}
        />
      </div>

      <p className="mt-3 px-1 text-xs leading-relaxed text-ink-soft/80">
        Catatan: perubahan role, suspend, atau ban langsung berlaku pada sesi user berikutnya
        karena token JWT disinkronkan ulang dengan database. Admin tidak dapat mengubah akunnya
        sendiri, dan admin aktif terakhir tidak dapat diturunkan atau diblokir.
      </p>
    </div>
  );
}
