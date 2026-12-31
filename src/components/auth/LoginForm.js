"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, getSession } from "next-auth/react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { loginSchema } from "@/lib/validations/auth";
import { resolvePostLoginPath } from "@/lib/auth-shared";
import {
  errorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/form-styles";

const ERROR_MESSAGES = {
  credentials: "Email atau password salah.",
  CredentialsSignin: "Email atau password salah.",
  suspended:
    "Akun Anda sedang ditangguhkan. Hubungi admin untuk informasi lebih lanjut.",
  banned: "Akun Anda telah diblokir. Hubungi admin untuk informasi lebih lanjut.",
  forbidden: "Akses ditolak. Halaman tersebut hanya dapat dibuka oleh admin.",
  AccessDenied: "Akses ditolak. Halaman tersebut hanya dapat dibuka oleh admin.",
  OAuthAccountNotLinked:
    "Email ini sudah terdaftar dengan metode lain. Silakan masuk dengan email dan password.",
  Configuration:
    "Konfigurasi autentikasi belum lengkap. Hubungi pengelola website.",
  Verification: "Tautan verifikasi tidak valid atau sudah kedaluwarsa.",
};

function mapAuthError(code) {
  if (!code) return "Terjadi kesalahan saat masuk. Coba lagi beberapa saat.";
  return ERROR_MESSAGES[code] || "Terjadi kesalahan saat masuk. Coba lagi beberapa saat.";
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.99 3.09C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

export default function LoginForm({
  callbackUrl = "",
  initialError = "",
  notice = "",
  googleEnabled = false,
  showDemo = false,
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(() =>
    initialError ? mapAuthError(initialError) : ""
  );
  const [redirecting, setRedirecting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const loading = isSubmitting || redirecting;

  async function onSubmit(values) {
    if (loading) return;
    setServerError("");
    setRedirecting(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: values.email,
        password: values.password,
        remember: Boolean(values.remember),
      });

      if (!result || result.error) {
        setServerError(mapAuthError(result?.code || result?.error));
        setRedirecting(false);
        return;
      }

      const session = await getSession();
      const role = session?.user?.role;
      if (!role) {
        setServerError("Sesi tidak dapat dibuat. Coba masuk sekali lagi.");
        setRedirecting(false);
        return;
      }

      const destination = resolvePostLoginPath(role, callbackUrl);
      router.replace(destination);
      router.refresh();
    } catch (error) {
      console.error("[login]", error);
      setServerError("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
      setRedirecting(false);
    }
  }

  async function handleGoogle() {
    if (googleLoading || loading) return;
    setServerError("");
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/auth/redirect" });
    } catch (error) {
      console.error("[login:google]", error);
      setServerError("Gagal memulai login dengan Google. Coba lagi.");
      setGoogleLoading(false);
    }
  }

  const registerHref = callbackUrl
    ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/register";

  return (
    <div>
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full bg-brand-tint/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep">
          Selamat datang kembali
        </span>
        <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-tight text-ink">
          Masuk ke akunmu
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Kelola kafe, ulasan, dan laporan dari satu tempat.
        </p>
      </div>

      {notice === "registered" && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <p>Registrasi berhasil! Silakan masuk dengan akun baru Anda.</p>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/55"
              aria-hidden="true"
            />
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="nama@email.com"
              className={`${inputClass} pl-10`}
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p id="email-error" className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <Lock
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/55"
              aria-hidden="true"
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Masukkan password"
              className={`${inputClass} pl-10 pr-11`}
              aria-invalid={errors.password ? "true" : "false"}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-soft/70 transition hover:bg-surface-low hover:text-ink"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              aria-pressed={showPassword}
              title={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? (
                <EyeOff size={17} aria-hidden="true" />
              ) : (
                <Eye size={17} aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label
            htmlFor="remember"
            className="flex cursor-pointer select-none items-center gap-2 text-sm text-ink-soft"
          >
            <input
              id="remember"
              type="checkbox"
              className="h-4 w-4 cursor-pointer rounded border-line accent-brand"
              {...register("remember")}
            />
            Ingat saya
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-brand transition hover:text-brand-deep hover:underline underline-offset-4"
          >
            Lupa password?
          </Link>
        </div>

        <button type="submit" disabled={loading} className={`${primaryButtonClass} w-full`}>
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
              {redirecting && !isSubmitting ? "Mengalihkan..." : "Memproses..."}
            </>
          ) : (
            <>
              Masuk
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
              atau
            </span>
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading || loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
            ) : (
              <GoogleIcon />
            )}
            {googleLoading ? "Mengalihkan ke Google..." : "Masuk dengan Google"}
          </button>
        </>
      )}

      {showDemo && (
        <div className="mt-5 rounded-xl border border-dashed border-line bg-surface-low/70 px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
          <p className="font-semibold text-ink">Akun demo (hasil seed):</p>
          <p className="mt-1">
            Admin: <code className="font-mono text-ink-warm">admin@ruangkafe.id</code> /{" "}
            <code className="font-mono text-ink-warm">admin123</code>
          </p>
          <p>
            User: <code className="font-mono text-ink-warm">user@ruangkafe.id</code> /{" "}
            <code className="font-mono text-ink-warm">user1234</code>
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-ink-soft">
        Belum punya akun?{" "}
        <Link
          href={registerHref}
          className="font-semibold text-brand transition hover:text-brand-deep hover:underline underline-offset-4"
        >
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
