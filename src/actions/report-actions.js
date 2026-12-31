"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/auth-guard";

const AUTH_ERROR = "Sesi berakhir atau Anda tidak memiliki akses admin.";

function revalidateReports() {
  revalidatePath("/admin/reports");
  revalidatePath("/admin/dashboard");
}

/** Tandai laporan selesai (RESOLVED). */
export async function resolveReport(reportId, adminNote = "") {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof reportId !== "string" || !reportId) {
    return { ok: false, error: "ID laporan tidak valid." };
  }

  try {
    const note = typeof adminNote === "string" ? adminNote.trim().slice(0, 500) : "";
    const report = await prisma.report.update({
      where: { id: reportId },
      data: {
        status: "RESOLVED",
        resolvedAt: new Date(),
        ...(note ? { adminNote: note } : {}),
      },
      select: { id: true },
    });

    revalidateReports();
    return { ok: true, id: report.id, message: "Laporan ditandai selesai." };
  } catch (error) {
    if (error?.code === "P2025") {
      return { ok: false, error: "Laporan tidak ditemukan." };
    }
    console.error("[resolveReport]", error);
    return { ok: false, error: "Gagal memperbarui laporan. Coba lagi." };
  }
}

/** Buka kembali laporan menjadi PENDING. */
export async function reopenReport(reportId) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof reportId !== "string" || !reportId) {
    return { ok: false, error: "ID laporan tidak valid." };
  }

  try {
    const report = await prisma.report.update({
      where: { id: reportId },
      data: { status: "PENDING", resolvedAt: null },
      select: { id: true },
    });

    revalidateReports();
    return { ok: true, id: report.id, message: "Laporan dibuka kembali." };
  } catch (error) {
    if (error?.code === "P2025") {
      return { ok: false, error: "Laporan tidak ditemukan." };
    }
    console.error("[reopenReport]", error);
    return { ok: false, error: "Gagal memperbarui laporan. Coba lagi." };
  }
}
