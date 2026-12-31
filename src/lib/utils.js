/** Gabungkan className secara kondisional. */
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/** Bentuk query string URL dari objek, abaikan nilai kosong. */
export function toQueryString(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
