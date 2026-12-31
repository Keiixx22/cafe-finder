import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getHomeForRole } from "@/lib/auth-shared";

export const dynamic = "force-dynamic";

/**
 * Tujuan callback OAuth (mis. Google): arahkan ke dashboard sesuai role.
 * URL: /auth/redirect
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  redirect(getHomeForRole(session.user.role));
}
