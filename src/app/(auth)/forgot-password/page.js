import Link from "next/link";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { primaryButtonClass } from "@/components/ui/form-styles";

export const metadata = {
  title: "Lupa Password — RuangKafe",
  description: "Panduan memulihkan akses akun RuangKafe.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <div>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-tint/70 text-brand-deep">
          <KeyRound size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-[30px] font-semibold leading-tight tracking-tight text-ink">
          Lupa password?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Fitur reset password mandiri melalui email belum diaktifkan di website ini
          (belum ada layanan pengiriman email yang terhubung).
        </p>

        <div className="mt-6 space-y-3">
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface-low/70 p-4">
            <Mail size={18} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">Hubungi admin</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                Kirim email ke{" "}
                <a
                  href="mailto:admin@ruangkafe.id"
                  className="font-semibold text-brand hover:underline underline-offset-4"
                >
                  admin@ruangkafe.id
                </a>{" "}
                dari alamat email akunmu agar admin dapat membantu mengatur ulang password.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface-low/70 p-4">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">Demi keamanan akun</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                Admin tidak akan pernah meminta password lamamu. Password baru akan dibuat
                ulang oleh admin dan sebaiknya segera diganti setelah berhasil masuk.
              </p>
            </div>
          </div>
        </div>

        <Link href="/login" className={`${primaryButtonClass} mt-6 w-full`}>
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke halaman masuk
        </Link>

        <p className="mt-5 text-center text-sm text-ink-soft">
          Ingat passwordmu?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand transition hover:text-brand-deep hover:underline underline-offset-4"
          >
            Masuk sekarang
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
