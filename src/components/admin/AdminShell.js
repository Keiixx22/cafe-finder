"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coffee,
  ExternalLink,
  Flag,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Settings,
  Store,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { useAdminStore } from "@/store/admin-store";
import LogoutButton from "@/components/auth/LogoutButton";
import ToastViewport from "@/components/admin/ToastViewport";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/cafes", label: "Cafes", icon: Store },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, badgeKey: "reviews" },
  { href: "/admin/reports", label: "Reports", icon: Flag, badgeKey: "reports" },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function isActivePath(pathname, href) {
  if (href === "/admin/dashboard") {
    return pathname === "/admin" || pathname === "/admin/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Layout admin: sidebar kiri + topbar. State drawer mobile & toast via Zustand. */
export default function AdminShell({ user, badges = {}, children }) {
  const pathname = usePathname();
  const sidebarOpen = useAdminStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAdminStore((state) => state.setSidebarOpen);

  // Tutup drawer otomatis setiap pindah halaman.
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname, setSidebarOpen]);

  // Kunci scroll body saat drawer mobile terbuka.
  useEffect(() => {
    if (!sidebarOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [sidebarOpen]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") setSidebarOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [setSidebarOpen]);

  const activeItem = NAV_ITEMS.find((item) => isActivePath(pathname, item.href));
  const pageTitle = activeItem?.label || "Admin";
  const displayName = user?.name || "Admin";
  const displayEmail = user?.email || "";

  return (
    <div className="min-h-screen bg-[#f6f4f1] text-ink">
      {/* Overlay drawer mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ===== SIDEBAR ===== */}
      <aside
        id="admin-sidebar"
        aria-label="Navigasi admin"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[86vw] flex-col bg-dark text-white shadow-2xl transition-transform duration-200 ease-out lg:w-64 lg:translate-x-0 lg:shadow-none",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-5">
          <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/30">
              <Coffee size={18} aria-hidden="true" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-lg font-semibold tracking-tight">
                RuangKafe
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
                Admin Panel
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Tutup menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
            Menu utama
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              const Icon = item.icon;
              const count = item.badgeKey ? Number(badges[item.badgeKey] || 0) : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      active
                        ? "bg-brand text-white shadow-[0_10px_24px_-12px_rgba(194,65,12,0.9)]"
                        : "text-white/65 hover:bg-white/8 hover:text-white"
                    )}
                  >
                    <Icon
                      size={18}
                      strokeWidth={active ? 2.2 : 1.8}
                      className={active ? "text-white" : "text-white/50 group-hover:text-white"}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                    {count > 0 && (
                      <span
                        className={cn(
                          "ml-auto min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold leading-none",
                          active ? "bg-white/20 text-white" : "bg-amber/20 text-amber"
                        )}
                        title={`${count} menunggu tindakan`}
                      >
                        {count > 99 ? "99+" : count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-white/8 hover:text-white"
          >
            <ExternalLink size={17} className="text-white/45" aria-hidden="true" />
            Lihat situs publik
          </Link>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/6 px-3 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand-deep">
              {initials(displayName)}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold text-white">{displayName}</span>
              <span className="block truncate text-[11px] text-white/45">{displayEmail}</span>
            </span>
          </div>
        </div>
      </aside>

      {/* ===== KONTEN ===== */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line/70 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink shadow-sm transition hover:bg-surface-low lg:hidden"
            aria-label="Buka menu"
            aria-controls="admin-sidebar"
            aria-expanded={sidebarOpen}
          >
            <Menu size={19} aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft/60">
              Admin
            </p>
            <p className="truncate font-display text-lg font-semibold leading-tight text-ink">
              {pageTitle}
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-[180px] truncate text-sm font-semibold leading-tight text-ink">
                {displayName}
              </p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-soft/70">
                Administrator
              </p>
            </div>
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand-deep ring-2 ring-white"
              aria-hidden="true"
            >
              {initials(displayName)}
            </span>
            <LogoutButton compact />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>

      <ToastViewport />
    </div>
  );
}
