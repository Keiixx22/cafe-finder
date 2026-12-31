import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import {
  getHomeForRole,
  isTokenUsable,
  SECURE_SESSION_COOKIE,
  SESSION_COOKIE,
} from "@/lib/auth-shared";

/**
 * Proteksi route (pengganti middleware.ts di Next.js 16 — lihat dokumentasi
 * "proxy.js"). Proxy hanya melakukan pengecekan optimistis; otorisasi penuh
 * tetap dilakukan di layout admin dan setiap Server Action.
 */
export async function proxy(request) {
  const { nextUrl } = request;
  const { pathname, search } = nextUrl;

  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isSecure =
    nextUrl.protocol === "https:" || String(forwardedProto || "").split(",")[0].trim() === "https";
  const cookieName = isSecure ? SECURE_SESSION_COOKIE : SESSION_COOKIE;
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

  let token = null;
  if (secret) {
    try {
      token = await getToken({
        req: request,
        secret,
        cookieName,
        salt: cookieName,
        secureCookie: isSecure,
      });
    } catch (error) {
      console.error("[proxy] gagal membaca token sesi:", error);
    }
  }

  if (!isTokenUsable(token)) token = null;

  const role = String(token?.role || "").toLowerCase();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // Sudah login tapi membuka halaman login/register → arahkan ke dashboard.
  if (isAuthPage) {
    if (token) {
      return NextResponse.redirect(new URL(getHomeForRole(role), nextUrl));
    }
    return NextResponse.next();
  }

  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");
  const isUserArea = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  // ===== AREA ADMIN =====
  if (isAdminArea) {
    if (!token) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "admin") {
      // Sudah login tetapi bukan admin → tolak dan arahkan ke halaman login.
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // ===== AREA USER =====
  if (isUserArea) {
    if (!token) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/login", "/register"],
};
