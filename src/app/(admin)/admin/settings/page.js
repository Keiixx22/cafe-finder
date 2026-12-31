import { CalendarDays, Mail, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth-guard";
import { formatDate, initials } from "@/lib/format";
import PageHeader from "@/components/admin/PageHeader";
import SettingsForm from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();

  return (
    <div>
      <PageHeader
        title="Pengaturan Akun"
        description="Perbarui profil dan keamanan akun admin yang sedang kamu gunakan."
      />

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SettingsForm user={{ name: admin.name, email: admin.email }} />
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-line/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(27,28,26,0.4)] sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-tint text-base font-bold text-brand-deep">
                {initials(admin.name || admin.email)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold text-ink">
                  {admin.name || "Admin"}
                </p>
                <p className="truncate text-xs text-ink-soft">{admin.email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-line/70 pt-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Mail size={16} className="mt-0.5 shrink-0 text-ink-soft/60" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/70">
                    Email
                  </dt>
                  <dd className="mt-0.5 break-all text-[13px] font-medium text-ink">
                    {admin.email}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  size={16}
                  className="mt-0.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/70">
                    Role &amp; status
                  </dt>
                  <dd className="mt-0.5 text-[13px] font-medium text-ink">
                    Administrator · Aktif
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDays
                  size={16}
                  className="mt-0.5 shrink-0 text-ink-soft/60"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/70">
                    Bergabung sejak
                  </dt>
                  <dd className="mt-0.5 text-[13px] font-medium text-ink">
                    {formatDate(admin.createdAt)}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-dashed border-line bg-surface-low/60 p-5 text-xs leading-relaxed text-ink-soft">
            <p className="font-semibold text-ink">Catatan keamanan</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4">
              <li>Password disimpan sebagai hash bcrypt, tidak pernah dalam bentuk teks biasa.</li>
              <li>Email akun tidak dapat diubah dari halaman ini untuk menghindari konflik akun.</li>
              <li>Jika akun terhubung dengan Google, ubah password tetap dapat dilakukan selama password lokal tersedia.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
