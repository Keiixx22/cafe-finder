import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import CafeForm from "@/components/admin/CafeForm";

export const metadata = { title: "Tambah Cafe" };

export default function CreateCafePage() {
  return (
    <div>
      <PageHeader
        title="Tambah Cafe"
        description="Lengkapi informasi dasar, foto, dan fasilitas cafe baru."
        actions={
          <Link
            href="/admin/cafes"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Kembali
          </Link>
        }
      />
      <CafeForm mode="create" />
    </div>
  );
}
