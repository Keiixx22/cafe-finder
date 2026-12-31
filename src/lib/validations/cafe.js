import { z } from "zod";
import { CAFE_STATUSES, FACILITY_IDS } from "@/lib/constants";

export const cafeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama cafe minimal 3 karakter.")
    .max(100, "Nama cafe maksimal 100 karakter."),
  address: z
    .string()
    .trim()
    .min(5, "Alamat minimal 5 karakter.")
    .max(250, "Alamat maksimal 250 karakter."),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(2000, "Deskripsi maksimal 2000 karakter."),
  openingHours: z
    .string()
    .trim()
    .min(3, "Jam buka minimal 3 karakter.")
    .max(120, "Jam buka maksimal 120 karakter."),
  status: z.enum(CAFE_STATUSES, {
    error: "Status cafe tidak valid.",
  }),
  facilities: z
    .array(z.enum(FACILITY_IDS, { error: "Fasilitas tidak dikenal." }))
    .max(FACILITY_IDS.length)
    .default([]),
});

/** Ambil nilai string dari FormData dengan aman. */
export function formString(formData, key) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
