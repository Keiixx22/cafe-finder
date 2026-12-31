"use client";

import { Ban, Clock, ShieldCheck, User } from "lucide-react";
import ConfirmActionButton from "@/components/admin/ConfirmActionButton";
import { updateUserRole, updateUserStatus } from "@/actions/user-actions";

/** Aksi per baris tabel user: ubah role & status (suspend / ban / aktifkan). */
export default function UserRowActions({ user, currentAdminId }) {
  if (user.id === currentAdminId) {
    return (
      <span className="inline-flex h-9 items-center rounded-lg bg-surface-low px-3 text-xs font-semibold text-ink-soft">
        Akun Anda
      </span>
    );
  }

  const name = user.name || user.email;
  const smallButton = "px-2.5";

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {user.role === "USER" ? (
        <ConfirmActionButton
          action={updateUserRole}
          payload={[user.id, "ADMIN"]}
          title={`Jadikan ${name} admin?`}
          description="Admin dapat mengelola cafe, pengguna, ulasan, dan laporan. Pastikan kamu mempercayai orang ini."
          confirmLabel="Jadikan Admin"
          tone="brand"
          triggerLabel="Jadikan Admin"
          triggerIcon={ShieldCheck}
          triggerClassName={smallButton}
          successTitle="Role diperbarui"
            />
      ) : (
        <ConfirmActionButton
          action={updateUserRole}
          payload={[user.id, "USER"]}
          title={`Turunkan role ${name}?`}
          description="Akun ini akan kehilangan akses ke seluruh halaman admin dan kembali menjadi pengguna biasa."
          confirmLabel="Jadikan User"
          tone="warning"
          triggerLabel="Jadikan User"
          triggerIcon={User}
          triggerClassName={smallButton}
          successTitle="Role diperbarui"
        />
      )}

      {user.status === "ACTIVE" && (
        <>
          <ConfirmActionButton
            action={updateUserStatus}
            payload={[user.id, "SUSPENDED"]}
            title={`Tangguhkan akun ${name}?`}
            description="Akun yang ditangguhkan tidak dapat masuk sampai diaktifkan kembali. Ulasan dan datanya tetap tersimpan."
            confirmLabel="Tangguhkan"
            tone="warning"
            triggerLabel="Suspend"
            triggerIcon={Clock}
            triggerClassName={`${smallButton} hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800`}
            successTitle="Status diperbarui"
          />
          <ConfirmActionButton
            action={updateUserStatus}
            payload={[user.id, "BANNED"]}
            title={`Blokir akun ${name}?`}
            description="Akun yang diblokir tidak dapat masuk ke RuangKafe. Kamu dapat mengaktifkannya kembali kapan saja."
            confirmLabel="Blokir Akun"
            tone="danger"
            triggerLabel="Ban"
            triggerIcon={Ban}
            triggerClassName={`${smallButton} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}
            successTitle="Status diperbarui"
          />
        </>
      )}

      {user.status === "SUSPENDED" && (
        <>
          <ConfirmActionButton
            action={updateUserStatus}
            payload={[user.id, "ACTIVE"]}
            title={`Aktifkan kembali ${name}?`}
            description="User akan dapat masuk dan menggunakan akunnya seperti biasa."
            confirmLabel="Aktifkan"
            tone="success"
            triggerLabel="Aktifkan"
            triggerIcon={ShieldCheck}
            triggerClassName={`${smallButton} hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700`}
            successTitle="Status diperbarui"
          />
          <ConfirmActionButton
            action={updateUserStatus}
            payload={[user.id, "BANNED"]}
            title={`Blokir akun ${name}?`}
            description="Akun yang diblokir tidak dapat masuk ke RuangKafe. Kamu dapat mengaktifkannya kembali kapan saja."
            confirmLabel="Blokir Akun"
            tone="danger"
            triggerLabel="Ban"
            triggerIcon={Ban}
            triggerClassName={`${smallButton} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}
            successTitle="Status diperbarui"
          />
        </>
      )}

      {user.status === "BANNED" && (
        <ConfirmActionButton
          action={updateUserStatus}
          payload={[user.id, "ACTIVE"]}
          title={`Aktifkan kembali ${name}?`}
          description="User akan dapat masuk dan menggunakan akunnya seperti biasa."
          confirmLabel="Aktifkan"
          tone="success"
          triggerLabel="Aktifkan"
          triggerIcon={ShieldCheck}
          triggerClassName={`${smallButton} hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700`}
          successTitle="Status diperbarui"
        />
      )}
    </div>
  );
}
