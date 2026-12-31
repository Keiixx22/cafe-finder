"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/auth-guard";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validations/auth";

const AUTH_ERROR = "Sesi berakhir atau Anda tidak memiliki akses admin.";

/** Perbarui nama tampilan admin. */
export async function updateAdminProfile(values) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };

  const parsed = updateProfileSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await prisma.user.update({
      where: { id: admin.id },
      data: { name: parsed.data.name },
    });
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Profil berhasil diperbarui." };
  } catch (error) {
    console.error("[updateAdminProfile]", error);
    return { ok: false, error: "Gagal memperbarui profil. Coba lagi." };
  }
}

/** Ganti password admin (wajib verifikasi password saat ini). */
export async function changeAdminPassword(values) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };

  const parsed = changePasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: admin.id },
      select: { passwordHash: true },
    });

    if (!dbUser?.passwordHash) {
      return {
        ok: false,
        error: "Akun ini masuk melalui Google dan belum memiliki password lokal.",
      };
    }

    const currentValid = await bcrypt.compare(parsed.data.currentPassword, dbUser.passwordHash);
    if (!currentValid) {
      return { ok: false, fieldErrors: { currentPassword: ["Password saat ini salah."] } };
    }

    const isSame = await bcrypt.compare(parsed.data.newPassword, dbUser.passwordHash);
    if (isSame) {
      return {
        ok: false,
        fieldErrors: { newPassword: ["Password baru harus berbeda dari password saat ini."] },
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await prisma.user.update({ where: { id: admin.id }, data: { passwordHash } });

    return { ok: true, message: "Password berhasil diubah." };
  } catch (error) {
    console.error("[changeAdminPassword]", error);
    return { ok: false, error: "Gagal mengubah password. Coba lagi." };
  }
}
