"use client";

import { CheckCircle2, RotateCcw } from "lucide-react";
import ConfirmActionButton from "@/components/admin/ConfirmActionButton";
import { reopenReport, resolveReport } from "@/actions/report-actions";

/** Aksi laporan: tandai selesai (resolved) atau buka kembali (pending). */
export default function ReportRowActions({ reportId, status, cafeName }) {
  if (status === "RESOLVED") {
    return (
      <div className="flex justify-end">
        <ConfirmActionButton
          action={reopenReport}
          payload={reportId}
          title="Buka kembali laporan ini?"
          description={`Laporan untuk ${cafeName || "cafe"} akan dikembalikan ke status Pending agar dapat ditindaklanjuti lagi.`}
          confirmLabel="Buka Kembali"
          tone="warning"
          triggerLabel="Buka Kembali"
          triggerIcon={RotateCcw}
          triggerClassName="px-2.5 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
          successTitle="Laporan dibuka kembali"
        />
      </div>
    );
  }

  return (
    <div className="flex justify-end">
      <ConfirmActionButton
        action={resolveReport}
        payload={reportId}
        title="Tandai laporan selesai?"
        description={`Laporan untuk ${cafeName || "cafe"} akan ditandai Resolved. Pastikan masalahnya sudah ditangani atau datanya sudah diperbaiki.`}
        confirmLabel="Tandai Selesai"
        tone="success"
        triggerLabel="Tandai Selesai"
        triggerIcon={CheckCircle2}
        triggerClassName="px-2.5 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
        successTitle="Laporan ditandai selesai"
      />
    </div>
  );
}
