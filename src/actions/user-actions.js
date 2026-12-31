"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/auth-guard";
import { USER_STATUS_LABEL, ROLE_LABEL } from "@/lib/constants";

const AUTH_ERROR = "Sesi berakhir atau Anda tidak memiliki akses admin.";
const VALID_STATUS = ["ACTIVE", "SUSPENDED", "BANNED"];
const VALID_ROLE = ["USER", "ADMIN"];

function revalidateUsers() {
  revalidatePath("/admin/users");
  revalidatePath("/admin/dashboard");
}

async function countActiveAdmins() {
  return prisma.user.count({ where: { role: "ADMIN", status: "ACTIVE" } });
}

/** Ubah status user: ACTIVE / SUSPENDED / BANNED. */
export async function updateUserStatus(userId, status) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof userId !== "string" || !userId || !VALID_STATUS.includes(status)) {
    return { ok: false, error: "Permintaan tidak valid." };
  }
  if (userId === admin.id) {
    return { ok: false, error: "Anda tidak dapat mengubah status akun Anda sendiri." };
  }

  try {
    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, role: true, status: true },
    });
    if (!target) return { ok: false, error: "User tidak ditemukan." };
    if (target.status === status) {
      return { ok: true, message: "Status user tidak berubah." };
    }

    // Jangan sampai admin aktif terakhir ikut tersuspend/terblokir.
    if (target.role === "ADMIN" && status !== "ACTIVE" && target.status === "ACTIVE") {
      const activeAdmins = await countActiveAdmins();
      if (activeAdmins <= 1) {
        return { ok: false, error: "Tidak dapat menonaktifkan admin aktif terakhir." };
      }
    }

    await prisma.user.update({ where: { id: userId }, data: { status } });
    revalidateUsers();

    const label = target.name || target.id;
    return {
      ok: true,
      message:
        status === "ACTIVE"
          ? `Akun ${label} diaktifkan kembali.`
          : `Akun ${label} sekarang ${USER_STATUS_LABEL[status].toLowerCase()}.`,
    };
  } catch (error) {
    console.error("[updateUserStatus]", error);
    return { ok: false, error: "Gagal memperbarui status user. Coba lagi." };
  }
}

/** Ubah role user: USER / ADMIN. */
export async function updateUserRole(userId, role) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof userId !== "string" || !userId || !VALID_ROLE.includes(role)) {
    return { ok: false, error: "Permintaan tidak valid." };
  }
  if (userId === admin.id) {
    return { ok: false, error: "Anda tidak dapat mengubah role akun Anda sendiri." };
  }

  try {
    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, role: true, status: true },
    });
    if (!target) return { ok: false, error: "User tidak ditemukan." };
    if (target.role === role) {
      return { ok: true, message: "Role user tidak berubah." };
    }

    // Cegah demosi admin aktif terakhir.
    if (target.role === "ADMIN" && target.status === "ACTIVE" && role === "USER") {
      const activeAdmins = await countActiveAdmins();
      if (activeAdmins <= 1) {
        return { ok: false, error: "Tidak dapat menurunkan role admin aktif terakhir." };
      }
    }

    await prisma.user.update({ where: { id: userId }, data: { role } });
    revalidateUsers();

    return {
      ok: true,
      message: `Role ${target.name || target.id} diubah menjadi ${ROLE_LABEL[role]}.`,
    };
  } catch (error) {
    console.error("[updateUserRole]", error);
    return { ok: false, error: "Gagal mengubah role user. Coba lagi." };
  }
}
