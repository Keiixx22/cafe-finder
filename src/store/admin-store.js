"use client";

import { create } from "zustand";

let toastCounter = 0;
const TOAST_DURATION = 4500;

/**
 * State ringan khusus area admin (Zustand):
 * - sidebarOpen : drawer sidebar di mobile
 * - toasts      : notifikasi hasil Server Action
 */
export const useAdminStore = create((set, get) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: Boolean(open) }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  toasts: [],
  addToast: ({ type = "success", title, message }) => {
    const id = ++toastCounter;
    set((state) => ({
      toasts: [...state.toasts, { id, type, title, message }],
    }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => get().dismissToast(id), TOAST_DURATION);
    }
    return id;
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

/** Helper untuk memanggil toast dari event handler / komponen client. */
export function toast({ type = "success", title, message }) {
  return useAdminStore.getState().addToast({ type, title, message });
}

/** Tampilkan hasil Server Action ({ ok, message, error }) sebagai toast. */
export function toastResult(result, { successTitle, errorTitle } = {}) {
  if (result?.ok) {
    toast({
      type: "success",
      title: successTitle || "Berhasil",
      message: result.message || "Perubahan disimpan.",
    });
    return true;
  }
  toast({
    type: "error",
    title: errorTitle || "Gagal",
    message: result?.error || "Terjadi kesalahan. Coba lagi.",
  });
  return false;
}
