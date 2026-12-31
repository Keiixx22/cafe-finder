"use client";

import { Check, Trash2, X } from "lucide-react";
import ConfirmActionButton from "@/components/admin/ConfirmActionButton";
import { approveReview, deleteReview, rejectReview } from "@/actions/review-actions";

/** Aksi moderasi per baris review: setujui / tolak / hapus. */
export default function ReviewRowActions({ reviewId, status, cafeName, userName }) {
  const context = `ulasan dari ${userName || "pengguna"} untuk ${cafeName || "cafe"}`;
  const buttonClass = "px-2.5";

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {status !== "APPROVED" && (
        <ConfirmActionButton
          action={approveReview}
          payload={reviewId}
          title="Setujui review ini?"
          description={`Review ${context} akan ditampilkan dan dihitung ke rating rata-rata cafe.`}
          confirmLabel="Setujui Review"
          tone="success"
          triggerLabel="Setujui"
          triggerIcon={Check}
          triggerClassName={`${buttonClass} hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700`}
          successTitle="Review disetujui"
        />
      )}

      {status !== "REJECTED" && (
        <ConfirmActionButton
          action={rejectReview}
          payload={reviewId}
          title="Tolak review ini?"
          description={`Review ${context} tidak akan ditampilkan dan tidak dihitung ke rating cafe. Review tetap tersimpan untuk riwayat moderasi.`}
          confirmLabel="Tolak Review"
          tone="warning"
          triggerLabel="Tolak"
          triggerIcon={X}
          triggerClassName={`${buttonClass} hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800`}
          successTitle="Review ditolak"
        />
      )}

      <ConfirmActionButton
        action={deleteReview}
        payload={reviewId}
        title="Hapus review secara permanen?"
        description={`Review ${context} beserta isinya akan dihapus dari database dan rating cafe dihitung ulang. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus Permanen"
        tone="danger"
        triggerLabel="Hapus"
        triggerIcon={Trash2}
        triggerClassName={`${buttonClass} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}
        successTitle="Review dihapus"
      />
    </div>
  );
}
