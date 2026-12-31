/**
 * Konstanta auth yang aman di-import dari Edge/Proxy maupun server.
 * Jangan import Prisma atau modul Node-only di file ini.
 */

export const SESSION_COOKIE = "authjs.session-token";
export const SECURE_SESSION_COOKIE = "__Secure-authjs.session-token";

/** "Remember me" = false → sesi berlaku maksimal 24 jam (logis, dicek di JWT & proxy). */
export const REMEMBER_ME_TTL_MS = 24 * 60 * 60 * 1000;
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export const ROLE_HOME = {
  admin: "/admin/dashboard",
  user: "/dashboard",
};

export function getHomeForRole(role) {
  return ROLE_HOME[String(role || "").toLowerCase()] || ROLE_HOME.user;
}

/** Cek apakah token JWT masih dianggap valid oleh aplikasi. */
export function isTokenUsable(token) {
  if (!token || !token.sub) return false;
  if (String(token.status || "").toLowerCase() !== "active") return false;
  if (token.remember === false) {
    const loginAt = Number(token.loginAt || 0);
    if (!loginAt || Date.now() - loginAt > REMEMBER_ME_TTL_MS) return false;
  }
  return true;
}

/** Hanya izinkan redirect internal (mencegah open redirect). */
export function safeInternalPath(value, fallback = "") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}

/** Tentukan tujuan setelah login berdasarkan role + callbackUrl. */
export function resolvePostLoginPath(role, callbackUrl) {
  const home = getHomeForRole(role);
  const target = safeInternalPath(callbackUrl);
  if (!target) return home;
  if (String(role).toLowerCase() === "admin" && target.startsWith("/admin")) return target;
  if (String(role).toLowerCase() !== "admin" && !target.startsWith("/admin") && target !== "/login" && target !== "/register") {
    return target;
  }
  return home;
}
