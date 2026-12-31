"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/auth-guard";
import { cafeSchema, formString } from "@/lib/validations/cafe";
import { slugify } from "@/lib/format";
import {
  deleteCafeImage,
  isUploadedFile,
  saveCafeImage,
  StorageError,
} from "@/lib/storage";

const AUTH_ERROR = "Sesi berakhir atau Anda tidak memiliki akses admin.";

function revalidateCafePages(id) {
  revalidatePath("/admin/cafes");
  revalidatePath("/admin/dashboard");
  if (id) revalidatePath(`/admin/cafes/${id}/edit`);
}

function parseCafeForm(formData) {
  const raw = {
    name: formString(formData, "name"),
    address: formString(formData, "address"),
    description: formString(formData, "description"),
    openingHours: formString(formData, "openingHours"),
    status: formString(formData, "status"),
    facilities: formData.getAll("facilities").filter((v) => typeof v === "string"),
  };
  return cafeSchema.safeParse(raw);
}

async function generateUniqueSlug(name, excludeId = null) {
  const base = slugify(name);
  let candidate = base;
  let counter = 1;

  // Batasi iterasi supaya tidak pernah loop tanpa akhir.
  while (counter < 200) {
    const existing = await prisma.cafe.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }

  return `${base}-${Date.now().toString(36)}`;
}

/** Ambil file gambar dari FormData; null bila tidak ada file baru. */
function getImageFile(formData) {
  const file = formData.get("image");
  if (isUploadedFile(file) && file.size > 0) return file;
  return null;
}

export async function createCafe(formData) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };

  const parsed = parseCafeForm(formData);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let imageUrl = null;
  let newImageSaved = false;

  try {
    const file = getImageFile(formData);
    if (file) {
      imageUrl = await saveCafeImage(file);
      newImageSaved = Boolean(imageUrl);
    }

    const slug = await generateUniqueSlug(parsed.data.name);
    const cafe = await prisma.cafe.create({
      data: {
        ...parsed.data,
        slug,
        image: imageUrl,
        rating: 0,
        reviewCount: 0,
      },
      select: { id: true },
    });

    revalidateCafePages(cafe.id);
    return { ok: true, id: cafe.id, message: "Cafe berhasil ditambahkan." };
  } catch (error) {
    if (newImageSaved) await deleteCafeImage(imageUrl);

    if (error instanceof StorageError) {
      return { ok: false, fieldErrors: { image: [error.message] } };
    }
    console.error("[createCafe]", error);
    return { ok: false, error: "Gagal menyimpan cafe. Coba lagi beberapa saat." };
  }
}

export async function updateCafe(formData) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };

  const id = formString(formData, "id");
  if (!id) return { ok: false, error: "ID cafe tidak ditemukan." };

  const parsed = parseCafeForm(formData);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const existing = await prisma.cafe.findUnique({
    where: { id },
    select: { id: true, image: true },
  });
  if (!existing) return { ok: false, error: "Cafe tidak ditemukan atau sudah dihapus." };

  const removeImage = formString(formData, "removeImage") === "1";
  let newImageUrl = null;
  let newImageSaved = false;

  try {
    const file = getImageFile(formData);
    if (file) {
      newImageUrl = await saveCafeImage(file);
      newImageSaved = Boolean(newImageUrl);
    }

    let nextImage = existing.image;
    if (newImageUrl) nextImage = newImageUrl;
    else if (removeImage) nextImage = null;

    await prisma.cafe.update({
      where: { id },
      data: {
        ...parsed.data,
        image: nextImage,
      },
    });

    // Bersihkan file lama setelah update DB berhasil.
    if (existing.image && existing.image !== nextImage) {
      await deleteCafeImage(existing.image);
    }

    revalidateCafePages(id);
    return { ok: true, id, message: "Perubahan cafe berhasil disimpan." };
  } catch (error) {
    if (newImageSaved) await deleteCafeImage(newImageUrl);

    if (error instanceof StorageError) {
      return { ok: false, fieldErrors: { image: [error.message] } };
    }
    if (error?.code === "P2025") {
      return { ok: false, error: "Cafe tidak ditemukan atau sudah dihapus." };
    }
    console.error("[updateCafe]", error);
    return { ok: false, error: "Gagal memperbarui cafe. Coba lagi beberapa saat." };
  }
}

export async function deleteCafe(id) {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: AUTH_ERROR };
  if (typeof id !== "string" || !id) return { ok: false, error: "ID cafe tidak valid." };

  try {
    const cafe = await prisma.cafe.findUnique({
      where: { id },
      select: { id: true, name: true, image: true },
    });
    if (!cafe) return { ok: false, error: "Cafe tidak ditemukan atau sudah dihapus." };

    await prisma.cafe.delete({ where: { id } });
    if (cafe.image) await deleteCafeImage(cafe.image);

    revalidateCafePages(null);
    return { ok: true, message: `"${cafe.name}" berhasil dihapus.` };
  } catch (error) {
    if (error?.code === "P2025") {
      return { ok: false, error: "Cafe tidak ditemukan atau sudah dihapus." };
    }
    console.error("[deleteCafe]", error);
    return { ok: false, error: "Gagal menghapus cafe. Coba lagi beberapa saat." };
  }
}
