"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/auth-guard";

const AUTH_ERROR = "Sesi berakhir atau Anda tidak memiliki akses admin.";

function revalidateReviews() {
  revalidatePath("/admin/reviews");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/cafes");
}

/** Hitung ulang rating & jumlah ulasan cafe dari review berstatus APPROVED. */
async function recalculateCafeRating(tx, cafeId) {
  const agg = await tx.review.aggregate({
    where: { cafeId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });

  await tx.cafe.update({
    where: { id: cafeId },
    data: {
      rating: Number((agg._avg.rating ?? 0).toFixed(2)),
      reviewCount: agg._count._all,
    },
  });
}

async function setReviewStatus(reviewId, status, successMessage) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof reviewId !== "string" || !reviewId) {
    return { ok: false, error: "ID review tidak valid." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.review.findUnique({
        where: { id: reviewId },
        select: { id: true, cafeId: true, status: true },
      });
      if (!review) return null;

      await tx.review.update({ where: { id: reviewId }, data: { status } });
      await recalculateCafeRating(tx, review.cafeId);
      return review;
    });

    if (!result) return { ok: false, error: "Review tidak ditemukan atau sudah dihapus." };

    revalidateReviews();
    return { ok: true, message: successMessage };
  } catch (error) {
    if (error?.code === "P2025") {
      return { ok: false, error: "Review tidak ditemukan atau sudah dihapus." };
    }
    console.error("[moderateReview]", error);
    return { ok: false, error: "Gagal memproses review. Coba lagi." };
  }
}

/** Setujui review → tampil di publik & dihitung ke rating cafe. */
export async function approveReview(reviewId) {
  return setReviewStatus(reviewId, "APPROVED", "Review disetujui dan rating cafe diperbarui.");
}

/** Tolak review → tidak dihitung ke rating cafe. */
export async function rejectReview(reviewId) {
  return setReviewStatus(reviewId, "REJECTED", "Review ditolak.");
}

/** Hapus review permanen dan hitung ulang rating cafe. */
export async function deleteReview(reviewId) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof reviewId !== "string" || !reviewId) {
    return { ok: false, error: "ID review tidak valid." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.review.findUnique({
        where: { id: reviewId },
        select: { id: true, cafeId: true },
      });
      if (!review) return null;

      await tx.review.delete({ where: { id: reviewId } });
      await recalculateCafeRating(tx, review.cafeId);
      return review;
    });

    if (!result) return { ok: false, error: "Review tidak ditemukan atau sudah dihapus." };

    revalidateReviews();
    return { ok: true, message: "Review berhasil dihapus." };
  } catch (error) {
    if (error?.code === "P2025") {
      return { ok: false, error: "Review tidak ditemukan atau sudah dihapus." };
    }
    console.error("[deleteReview]", error);
    return { ok: false, error: "Gagal menghapus review. Coba lagi." };
  }
}
