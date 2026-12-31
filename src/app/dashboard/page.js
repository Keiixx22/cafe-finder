import Link from "next/link";
import { Coffee, Compass, ShieldCheck, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth-guard";
import LogoutButton from "@/components/auth/LogoutButton";
import { initials } from "@/lib/format";

export const metadata = {
  title: "Dashboard — RuangKafe",
};

export const dynamic = "force-dynamic";

export default async function UserDashboardPage() {
  const user = await requireUser();

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface-low">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(55rem 30rem at 10% -10%, rgba(194,65,12,0.12), transparent 60%), radial-gradient(40rem 26rem at 100% 100%, rgba(245,158,11,0.12), transparent 60%)",
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/25">
              <Coffee size={19} aria-hidden="true" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl font-semibold tracking-tight text-ink">
                RuangKafe
              </span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.22em] text-ink-soft/80">
                Cafe Finder Surakarta
              </span>
            </span>
          </Link>
          <LogoutButton compact />
        </header>

        <main className="mt-10">
          <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-[0_24px_70px_-32px_rgba(89,65,58,0.4)] sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-tint text-xl font-bold text-brand-deep">
                {initials(user.name || user.email)}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
                  Dashboard pengguna
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
                  Halo, {user.name || "Sobat Kafe"}!
                </h1>
                <p className="mt-1.5 break-words text-sm text-ink-soft">{user.email}</p>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-surface-low/70 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <ShieldCheck size={17} className="text-emerald-600" aria-hidden="true" />
                  Status akun
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                  Akunmu aktif dengan role <span className="font-semibold text-ink">User</span>.
                  Kamu dapat menyimpan koleksi kafe dan menulis ulasan.
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-low/70 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <UserRound size={17} className="text-brand" aria-hidden="true" />
                  Mulai jelajahi
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                  Temukan kafe yang cocok untuk belajar, bekerja, atau sekadar ngopi santai.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/cafe"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-[0_12px_26px_-12px_rgba(194,65,12,0.9)] transition hover:bg-brand-deep"
              >
                <Compass size={17} aria-hidden="true" />
                Jelajahi kafe
              </Link>
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
              >
                Kembali ke beranda
              </Link>
            </div>
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-ink-soft/80">
            Halaman ini adalah dashboard dasar untuk role user. Fitur koleksi & ulasan
            dapat ditambahkan mengikuti kebutuhan produk.
          </p>
        </main>
      </div>
    </div>
  );
}
