import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "@/lib/storage";

// Foto cafe hanya berupa file statis di folder uploads/cafes.
export const dynamic = "force-dynamic";

const CONTENT_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

// Nama file yang dibuat saveCafeImage: <timestamp>-<8 hex>.<ext>
const FILENAME_PATTERN = /^\d+-[a-f0-9]{8}\.(jpg|jpeg|png|webp)$/i;

export async function GET(_request, { params }) {
  const { path: segments } = await params;
  const parts = Array.isArray(segments) ? segments : [segments];

  // Hanya izinkan /uploads/cafes/<nama-file-yang-valid>. Nilai path lain
  // (termasuk upaya path traversal) langsung dianggap tidak ditemukan.
  if (parts.length !== 2 || parts[0] !== "cafes") {
    return new Response("Not Found", { status: 404 });
  }

  const filename = parts[1];
  if (!FILENAME_PATTERN.test(filename)) {
    return new Response("Not Found", { status: 404 });
  }

  try {
    const buffer = await readFile(path.join(UPLOAD_DIR, filename));
    const contentType =
      CONTENT_TYPES[path.extname(filename).toLowerCase()] || "application/octet-stream";

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.length),
        // Nama file unik & tidak pernah ditimpa, aman di-cache lama.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.error("[uploads] gagal membaca file:", error);
    }
    return new Response("Not Found", { status: 404 });
  }
}
