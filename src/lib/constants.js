/** Daftar fasilitas cafe (value disimpan di kolom Cafe.facilities). */
export const FACILITIES = [
  { id: "wifi", label: "Wi-Fi" },
  { id: "colokan", label: "Colokan listrik" },
  { id: "outdoor", label: "Area outdoor" },
  { id: "ac", label: "AC / Ruang dingin" },
  { id: "quiet", label: "Suasana tenang" },
  { id: "meeting_room", label: "Ruang meeting" },
  { id: "mushola", label: "Mushola" },
  { id: "parkir", label: "Area parkir" },
  { id: "smoking_area", label: "Area merokok" },
  { id: "pet_friendly", label: "Ramah hewan" },
];

export const FACILITY_IDS = FACILITIES.map((f) => f.id);

export const FACILITY_LABELS = Object.fromEntries(FACILITIES.map((f) => [f.id, f.label]));

export const CAFE_STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"];

export const CAFE_STATUS_LABEL = {
  PUBLISHED: "Terbit",
  DRAFT: "Draf",
  ARCHIVED: "Diarsipkan",
};

export const USER_STATUS_LABEL = {
  ACTIVE: "Aktif",
  SUSPENDED: "Ditangguhkan",
  BANNED: "Diblokir",
};

export const ROLE_LABEL = {
  USER: "User",
  ADMIN: "Admin",
};

export const REVIEW_STATUS_LABEL = {
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
};

export const REPORT_TYPE_LABEL = {
  WRONG_INFO: "Informasi tidak akurat",
  CLOSED_TEMPORARILY: "Tutup sementara",
  CLOSED_PERMANENTLY: "Tutup permanen",
  WRONG_LOCATION: "Lokasi / peta salah",
  OTHER: "Lainnya",
};

export const REPORT_STATUS_LABEL = {
  PENDING: "Pending",
  RESOLVED: "Resolved",
};

export const PAGE_SIZE = {
  cafes: 8,
  users: 10,
  reviews: 10,
  reports: 10,
};
