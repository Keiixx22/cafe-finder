import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Ambil user yang sedang login langsung dari database (role & status terbaru).
 * Di-cache per request agar layout + page tidak query berulang kali.
 */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { session: null, user: null };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return { session, user };
});

/** Untuk Server Component / layout: redirect bila bukan admin aktif. */
export async function requireAdmin() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" || user.status !== "ACTIVE") {
    redirect("/login?error=forbidden");
  }
  return user;
}

/** Untuk Server Component user area: redirect bila belum login / tidak aktif. */
export async function requireUser() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.status !== "ACTIVE") redirect("/login?error=forbidden");
  if (user.role === "ADMIN") redirect("/admin/dashboard");
  return user;
}

/**
 * Untuk Server Actions (tidak melempar redirect).
 * Mengembalikan user admin aktif, atau null jika tidak berhak.
 */
export async function getAdminUser() {
  const { user } = await getCurrentUser();
  if (!user) return null;
  if (user.role !== "ADMIN" || user.status !== "ACTIVE") return null;
  return user;
}
