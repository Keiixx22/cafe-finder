import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

/**
 * Storage foto cafe.
 *
 * Driver default: filesystem lokal di folder `uploads/cafes` (di root project,
 * di luar `public/`). File diakses lewat route handler `src/app/uploads/[...path]/route.js`
 * pada URL `/uploads/cafes/...`, karena file yang ditambahkan ke `public/` setelah
 * `next build` tidak dilayani oleh `next start`.
 *
 * Cocok untuk development / VPS dengan disk persisten. Di serverless (Vercel),
 * filesystem bersifat sementara; ganti isi `saveCafeImage`, `deleteCafeImage`,
 * dan route handler tersebut dengan SDK storage pilihanmu (Vercel Blob, S3,
 * Cloudinary, Supabase Storage, dll).
 */

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Folder fisik penyimpanan (relatif terhadap root project). */
export const UPLOAD_DIR = path.join(process.cwd(), "uploads", "cafes");

/** Prefix URL publik foto cafe. */
const URL_PREFIX = "/uploads/cafes/";

export class StorageError extends Error {
  constructor(message) {
    super(message);
    this.name = "StorageError";
  }
}

export function isUploadedFile(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.arrayBuffer === "function" &&
    typeof value.size === "number" &&
    typeof value.type === "string"
  );
}

/** Validasi file sebelum disimpan. Mengembalikan ekstensi atau melempar StorageError. */
export function validateImageFile(file) {
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    throw new StorageError("Format foto harus JPG, PNG, atau WEBP.");
  }
  if (file.size === 0) {
    throw new StorageError("File foto kosong.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new StorageError("Ukuran foto maksimal 2 MB.");
  }
  return ext;
}

/** Simpan foto cafe, mengembalikan URL publik (mis. /uploads/cafes/xxx.jpg). */
export async function saveCafeImage(file) {
  if (!isUploadedFile(file)) return null;
  const ext = validateImageFile(file);

  await mkdir(UPLOAD_DIR, { recursive: true });

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return `${URL_PREFIX}${filename}`;
}

/** Hapus foto lokal lama (hanya file di dalam folder upload cafe). */
export async function deleteCafeImage(imageUrl) {
  if (typeof imageUrl !== "string") return;
  if (!imageUrl.startsWith(URL_PREFIX)) return;

  // basename mencegah path traversal
  const filename = path.basename(imageUrl);
  try {
    await unlink(path.join(UPLOAD_DIR, filename));
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.error("[storage] gagal menghapus foto lama:", error);
    }
  }
}
