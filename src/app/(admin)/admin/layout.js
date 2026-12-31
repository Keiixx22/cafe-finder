import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: {
    default: "Admin Dashboard — RuangKafe",
    template: "%s — Admin RuangKafe",
  },
  robots: { index: false, follow: false },
};

// Semua halaman admin selalu dirender dinamis (butuh sesi & data terbaru).
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  // Proteksi berlapis: proxy.ts (optimistis) + pengecekan sesi & role di sini.
  const admin = await requireAdmin();

  const [pendingReviews, pendingReports] = await Promise.all([
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.report.count({ where: { status: "PENDING" } }),
  ]);

  return (
    <AdminShell
      user={{
        id: admin.id,
        name: admin.name,
        email: admin.email,
        image: admin.image,
      }}
      badges={{ reviews: pendingReviews, reports: pendingReports }}
    >
      {children}
    </AdminShell>
  );
}
