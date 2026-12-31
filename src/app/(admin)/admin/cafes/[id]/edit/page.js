import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/admin/PageHeader";
import CafeForm from "@/components/admin/CafeForm";

export const metadata = { title: "Edit Cafe" };

export default async function EditCafePage({ params }) {
  const { id } = await params;

  const cafe = await prisma.cafe.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      address: true,
      description: true,
      openingHours: true,
      status: true,
      facilities: true,
      image: true,
    },
  });

  if (!cafe) notFound();

  return (
    <div>
      <PageHeader
        title="Edit Cafe"
        description={`Perbarui data untuk "${cafe.name}". Perubahan langsung tersimpan ke database.`}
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
      <CafeForm mode="edit" cafe={cafe} />
    </div>
  );
}
