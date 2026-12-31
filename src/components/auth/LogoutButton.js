"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Loader2, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

/** Tombol logout — memanggil NextAuth signOut lalu kembali ke /login. */
export default function LogoutButton({
  className,
  label = "Keluar",
  compact = false,
}) {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;
    setLoading(true);
    try {
      await signOut({ redirect: false });
      window.location.assign("/login");
    } catch (error) {
      console.error("[logout]", error);
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-semibold text-ink-soft shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60",
        compact ? "h-10 px-3" : "h-11 px-4",
        className
      )}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <LogOut size={16} aria-hidden="true" />
      )}
      <span className={compact ? "hidden xl:inline" : ""}>{loading ? "Keluar..." : label}</span>
    </button>
  );
}
