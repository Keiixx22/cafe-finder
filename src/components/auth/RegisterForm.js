"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { registerSchema } from "@/lib/validations/auth";
import { registerUser } from "@/actions/auth-actions";
import {
  errorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/form-styles";

export default function RegisterForm({ callbackUrl = "" }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const loading = isSubmitting || redirecting;

  async function onSubmit(values) {
    if (loading) return;
    setServerError("");
    try {
      const result = await registerUser(values);
      if (!result?.ok) {
        const fieldErrors = result?.fieldErrors || {};
        let hasFieldError = false;
        for (const [field, messages] of Object.entries(fieldErrors)) {
          if (["name", "email", "password", "confirmPassword"].includes(field) && messages?.length) {
            setError(field, { type: "server", message: messages[0] });
            hasFieldError = true;
          }
        }
        if (!hasFieldError) {
          setServerError(result?.error || "Registrasi gagal. Coba lagi beberapa saat.");
        }
        return;
      }

      setRedirecting(true);
      const query = new URLSearchParams({ registered: "1" });
      if (callbackUrl) query.set("callbackUrl", callbackUrl);
      router.push(`/login?${query.toString()}`);
    } catch (error) {
      console.error("[register]", error);
      setServerError("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
    }
  }

  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";

  return (
    <div>
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full bg-brand-tint/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep">
          Bergabung gratis
        </span>
        <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-tight text-ink">
          Buat akun baru
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Simpan koleksi kafe dan bagikan ulasanmu di RuangKafe.
        </p>
      </div>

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
          <label htmlFor="name" className={labelClass}>
            Nama lengkap
          </label>
          <div className="relative">
            <User
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/55"
              aria-hidden="true"
            />
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Nama kamu"
              className={`${inputClass} pl-10`}
              aria-invalid={errors.name ? "true" : "false"}
              aria-describedby={errors.name ? "name-error" : undefined}
              {...register("name")}
            />
          </div>
          {errors.name && (
            <p id="name-error" className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.name.message}
            </p>
          )}
        </div>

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
              autoComplete="new-password"
              placeholder="Minimal 8 karakter, huruf & angka"
              className={`${inputClass} pl-10 pr-11`}
              aria-invalid={errors.password ? "true" : "false"}
              aria-describedby={errors.password ? "password-error" : "password-hint"}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-soft/70 transition hover:bg-surface-low hover:text-ink"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff size={17} aria-hidden="true" />
              ) : (
                <Eye size={17} aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p id="password-error" className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.password.message}
            </p>
          ) : (
            <p id="password-hint" className="mt-1.5 text-xs text-ink-soft/75">
              Minimal 8 karakter, mengandung huruf dan angka.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Konfirmasi password
          </label>
          <div className="relative">
            <Lock
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft/55"
              aria-hidden="true"
            />
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Ulangi password"
              className={`${inputClass} pl-10`}
              aria-invalid={errors.confirmPassword ? "true" : "false"}
              aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
              {...register("confirmPassword")}
            />
          </div>
          {errors.confirmPassword && (
            <p id="confirmPassword-error" className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={loading} className={`${primaryButtonClass} w-full`}>
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
              {redirecting ? "Mengalihkan..." : "Membuat akun..."}
            </>
          ) : (
            <>
              Daftar
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Sudah punya akun?{" "}
        <Link
          href={loginHref}
          className="font-semibold text-brand transition hover:text-brand-deep hover:underline underline-offset-4"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
