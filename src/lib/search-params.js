/** Helper pembacaan searchParams (Next.js 16: searchParams berupa Promise). */

export function firstParam(value) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parsePage(value) {
  const parsed = Number.parseInt(firstParam(value), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** Hitung metadata pagination & clamp halaman agar tidak melebihi totalPages. */
export function getPagination(total, requestedPage, pageSize) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, requestedPage || 1), totalPages);
  const skip = (page - 1) * pageSize;
  const from = total === 0 ? 0 : skip + 1;
  const to = Math.min(skip + pageSize, total);
  return { page, totalPages, skip, from, to };
}

/** Daftar nomor halaman dengan elipsis, contoh: [1, "…", 4, 5, 6, "…", 12] */
export function buildPageList(current, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages = new Set([1, totalPages, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => pages.add(n));
  if (current >= totalPages - 2) {
    [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => pages.add(n));
  }
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const result = [];
  let previous = 0;
  for (const n of sorted) {
    if (previous && n - previous > 1) result.push("ellipsis-" + n);
    result.push(n);
    previous = n;
  }
  return result;
}
