"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, KeyRound, Loader2, Save, UserRound } from "lucide-react";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validations/auth";
import { changeAdminPassword, updateAdminProfile } from "@/actions/settings-actions";
import { toastResult } from "@/store/admin-store";
import {
  errorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/form-styles";

const cardClass =
  "rounded-2xl border border-line/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(27,28,26,0.4)] sm:p-6";

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className={errorClass} role="alert">
      <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

function ProfileForm({ initialName }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: initialName || "" },
  });

  async function onSubmit(values) {
    setServerError("");
    try {
      const result = await updateAdminProfile(values);
      if (!result?.ok) {
        if (result?.fieldErrors?.name?.[0]) {
          setError("name", { type: "server", message: result.fieldErrors.name[0] });
        } else {
          setServerError(result?.error || "Gagal memperbarui profil.");
        }
        return;
      }
      reset({ name: values.name.trim() });
      toastResult(result, { successTitle: "Profil diperbarui", errorTitle: "Gagal" });
      router.refresh();
    } catch (error) {
      console.error("[ProfileForm]", error);
      setServerError("Tidak dapat terhubung ke server. Coba lagi.");
    }
  }

  return (
    <section className={cardClass}>
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint/70 text-brand-deep">
          <UserRound size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Profil Admin</h2>
          <p className="mt-0.5 text-[13px] text-ink-soft">
            Nama ini tampil di topbar dan sidebar dashboard admin.
          </p>
        </div>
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
          <label htmlFor="admin-name" className={labelClass}>
            Nama lengkap
          </label>
          <input
            id="admin-name"
            type="text"
            autoComplete="name"
            className={inputClass}
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={errors.name ? "admin-name-error" : undefined}
            {...register("name")}
          />
          <FieldError id="admin-name-error" message={errors.name?.message} />
        </div>

        <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
          {isSubmitting ? (
            <>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save size={16} aria-hidden="true" />
              Simpan Profil
            </>
          )}
        </button>
      </form>
    </section>
  );
}

function PasswordForm() {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values) {
    setServerError("");
    try {
      const result = await changeAdminPassword(values);
      if (!result?.ok) {
        if (result?.fieldErrors) {
          let handled = false;
          for (const field of ["currentPassword", "newPassword", "confirmPassword"]) {
            const message = result.fieldErrors[field]?.[0];
            if (message) {
              setError(field, { type: "server", message });
              handled = true;
            }
          }
          if (handled) return;
        }
        setServerError(result?.error || "Gagal mengubah password.");
        return;
      }
      reset();
      toastResult(result, { successTitle: "Password diubah", errorTitle: "Gagal" });
    } catch (error) {
      console.error("[PasswordForm]", error);
      setServerError("Tidak dapat terhubung ke server. Coba lagi.");
    }
  }

  return (
    <section className={cardClass}>
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <KeyRound size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Ubah Password</h2>
          <p className="mt-0.5 text-[13px] text-ink-soft">
            Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.
          </p>
        </div>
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
          <label htmlFor="currentPassword" className={labelClass}>
            Password saat ini
          </label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Masukkan password saat ini"
            className={inputClass}
            aria-invalid={errors.currentPassword ? "true" : "false"}
            aria-describedby={errors.currentPassword ? "currentPassword-error" : undefined}
            {...register("currentPassword")}
          />
          <FieldError id="currentPassword-error" message={errors.currentPassword?.message} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="newPassword" className={labelClass}>
              Password baru
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              className={inputClass}
              aria-invalid={errors.newPassword ? "true" : "false"}
              aria-describedby={errors.newPassword ? "newPassword-error" : undefined}
              {...register("newPassword")}
            />
            <FieldError id="newPassword-error" message={errors.newPassword?.message} />
          </div>
          <div>
            <label htmlFor="confirmPassword" className={labelClass}>
              Konfirmasi password baru
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Ulangi password baru"
              className={inputClass}
              aria-invalid={errors.confirmPassword ? "true" : "false"}
              aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
              {...register("confirmPassword")}
            />
            <FieldError id="confirmPassword-error" message={errors.confirmPassword?.message} />
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
          {isSubmitting ? (
            <>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
              Memproses...
            </>
          ) : (
            <>
              <KeyRound size={16} aria-hidden="true" />
              Ubah Password
            </>
          )}
        </button>
      </form>
    </section>
  );
}

export default function SettingsForm({ user }) {
  return (
    <div className="space-y-5">
      <ProfileForm initialName={user?.name || ""} />
      <PasswordForm />
    </div>
  );
}
