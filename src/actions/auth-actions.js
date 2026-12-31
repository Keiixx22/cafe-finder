"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";

/** Registrasi akun user baru (role USER, status ACTIVE). */
export async function registerUser(values) {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return {
        ok: false,
        fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk atau gunakan email lain."] },
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({
      data: { name, email, passwordHash, role: "USER", status: "ACTIVE" },
    });

    return { ok: true };
  } catch (error) {
    if (error?.code === "P2002") {
      return {
        ok: false,
        fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk atau gunakan email lain."] },
      };
    }
    console.error("[registerUser]", error);
    return { ok: false, error: "Terjadi kesalahan pada server. Coba lagi beberapa saat." };
  }
}
