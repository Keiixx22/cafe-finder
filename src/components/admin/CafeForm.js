"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AirVent,
  AlertCircle,
  Car,
  Cigarette,
  Dog,
  ImagePlus,
  Loader2,
  Moon,
  PlugZap,
  Presentation,
  Save,
  Trees,
  UploadCloud,
  VolumeX,
  Wifi,
  X,
} from "lucide-react";
import { cafeSchema } from "@/lib/validations/cafe";
import { CAFE_STATUSES, CAFE_STATUS_LABEL, FACILITIES } from "@/lib/constants";
import { createCafe, updateCafe } from "@/actions/cafe-actions";
import { toastResult } from "@/store/admin-store";
import {
  errorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectChevron,
  selectClass,
  textareaClass,
} from "@/components/ui/form-styles";

const FACILITY_ICONS = {
  wifi: Wifi,
  colokan: PlugZap,
  outdoor: Trees,
  ac: AirVent,
  quiet: VolumeX,
  meeting_room: Presentation,
  mushola: Moon,
  parkir: Car,
  smoking_area: Cigarette,
  pet_friendly: Dog,
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

const STATUS_HINTS = {
  PUBLISHED: "Tampil untuk semua pengunjung.",
  DRAFT: "Disimpan sebagai draf, belum ditampilkan.",
  ARCHIVED: "Disembunyikan dari daftar aktif.",
};

export default function CafeForm({ mode = "create", cafe = null }) {
  const isEdit = mode === "edit";
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [existingImage, setExistingImage] = useState(cafe?.image || null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(cafe?.image || null);
  const [imageError, setImageError] = useState("");
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(cafeSchema),
    defaultValues: {
      name: cafe?.name || "",
      address: cafe?.address || "",
      description: cafe?.description || "",
      openingHours: cafe?.openingHours || "",
      status: cafe?.status || "PUBLISHED",
      facilities: cafe?.facilities || [],
    },
  });

  const loading = isSubmitting || submitting;
  const descriptionValue = watch("description") || "";
  const selectedFacilities = watch("facilities") || [];
  const statusValue = watch("status");

  // Bersihkan object URL preview saat komponen dilepas.
  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function resetFileInput() {
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function applyFile(nextFile) {
    if (!nextFile) return;
    if (!ACCEPTED_TYPES.includes(nextFile.type)) {
      setImageError("Format foto harus JPG, PNG, atau WEBP.");
      resetFileInput();
      return;
    }
    if (nextFile.size > MAX_BYTES) {
      setImageError("Ukuran foto maksimal 2 MB.");
      resetFileInput();
      return;
    }
    setImageError("");
    setFile(nextFile);
    setRemoveExisting(false);
    setPreview((previous) => {
      if (previous && previous.startsWith("blob:")) URL.revokeObjectURL(previous);
      return URL.createObjectURL(nextFile);
    });
  }

  function handleFileChange(event) {
    applyFile(event.target.files?.[0]);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    applyFile(event.dataTransfer?.files?.[0]);
  }

  function handleRemoveImage() {
    setFile(null);
    setPreview((previous) => {
      if (previous && previous.startsWith("blob:")) URL.revokeObjectURL(previous);
      return null;
    });
    if (existingImage) setRemoveExisting(true);
    setImageError("");
    resetFileInput();
  }

  async function onSubmit(values) {
    if (loading) return;
    setServerError("");
    setSubmitting(true);

    const formData = new FormData();
    if (isEdit) formData.append("id", cafe.id);
    formData.append("name", values.name);
    formData.append("address", values.address);
    formData.append("description", values.description);
    formData.append("openingHours", values.openingHours);
    formData.append("status", values.status);
    for (const facility of values.facilities || []) {
      formData.append("facilities", facility);
    }
    if (file) formData.append("image", file);
    if (isEdit && removeExisting && !file) formData.append("removeImage", "1");

    try {
      const result = isEdit ? await updateCafe(formData) : await createCafe(formData);

      if (!result?.ok) {
        const fieldErrors = result?.fieldErrors || {};
        let handled = false;

        for (const [field, messages] of Object.entries(fieldErrors)) {
          const message = messages?.[0];
          if (!message) continue;
          if (field === "image") {
            setImageError(message);
            handled = true;
          } else if (
            ["name", "address", "description", "openingHours", "status", "facilities"].includes(
              field
            )
          ) {
            setError(field, { type: "server", message });
            handled = true;
          }
        }

        if (!handled) {
          setServerError(result?.error || "Gagal menyimpan cafe. Coba lagi beberapa saat.");
        }
        setSubmitting(false);
        return;
      }

      toastResult(result, {
        successTitle: isEdit ? "Perubahan disimpan" : "Cafe ditambahkan",
        errorTitle: "Gagal menyimpan cafe",
      });
      router.push("/admin/cafes");
      router.refresh();
    } catch (error) {
      console.error("[CafeForm]", error);
      setServerError("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
      setSubmitting(false);
    }
  }

  const cardClass =
    "rounded-2xl border border-line/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(27,28,26,0.4)] sm:p-6";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid items-start gap-5 lg:grid-cols-3">
      {/* ===== KOLOM UTAMA ===== */}
      <div className="space-y-5 lg:col-span-2">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
            <p>{serverError}</p>
          </div>
        )}

        <section className={cardClass}>
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-ink">Informasi Cafe</h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              Data utama yang ditampilkan pada halaman detail cafe.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className={labelClass}>
                Nama cafe <span className="text-brand">*</span>
              </label>
              <input
                id="name"
                type="text"
                placeholder="Contoh: Lightspace Coffee & Eatery"
                className={inputClass}
                aria-invalid={errors.name ? "true" : "false"}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name")}
              />
              {errors.name && (
                <p id="name-error" className={errorClass} role="alert">
                  <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="address" className={labelClass}>
                Alamat lengkap <span className="text-brand">*</span>
              </label>
              <textarea
                id="address"
                rows={2}
                placeholder="Nama jalan, kelurahan, kecamatan, kota, kode pos"
                className={`${textareaClass} resize-y`}
                aria-invalid={errors.address ? "true" : "false"}
                aria-describedby={errors.address ? "address-error" : undefined}
                {...register("address")}
              />
              {errors.address && (
                <p id="address-error" className={errorClass} role="alert">
                  <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
                  {errors.address.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="description" className={`${labelClass} mb-0`}>
                  Deskripsi <span className="text-brand">*</span>
                </label>
                <span className="text-[11px] tabular-nums text-ink-soft/65">
                  {descriptionValue.length}/2000
                </span>
              </div>
              <textarea
                id="description"
                rows={6}
                placeholder="Ceritakan suasana, menu andalan, dan hal yang membuat cafe ini nyaman..."
                className={`${textareaClass} resize-y`}
                aria-invalid={errors.description ? "true" : "false"}
                aria-describedby={errors.description ? "description-error" : undefined}
                {...register("description")}
              />
              {errors.description && (
                <p id="description-error" className={errorClass} role="alert">
                  <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
                  {errors.description.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="openingHours" className={labelClass}>
                Jam buka <span className="text-brand">*</span>
              </label>
              <input
                id="openingHours"
                type="text"
                placeholder="Contoh: Setiap hari, 08.00 – 22.00"
                className={inputClass}
                aria-invalid={errors.openingHours ? "true" : "false"}
                aria-describedby={errors.openingHours ? "openingHours-error" : "openingHours-hint"}
                {...register("openingHours")}
              />
              {errors.openingHours ? (
                <p id="openingHours-error" className={errorClass} role="alert">
                  <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
                  {errors.openingHours.message}
                </p>
              ) : (
                <p id="openingHours-hint" className="mt-1.5 text-xs text-ink-soft/75">
                  Tulis hari dan rentang jam dalam satu baris agar mudah dibaca.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className={cardClass}>
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-ink">Foto Cafe</h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              Gunakan foto lanskap yang terang. Format JPG, PNG, atau WEBP, maksimal 2 MB.
            </p>
          </div>

          <input
            ref={fileInputRef}
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={handleFileChange}
            aria-describedby={imageError ? "image-error" : "image-hint"}
          />

          {preview ? (
            <div>
              <div className="relative overflow-hidden rounded-2xl border border-line/80 bg-surface-low">
                {/* Preview bisa berupa blob URL, jadi gunakan <img> biasa. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Pratinjau foto cafe"
                  className="h-56 w-full object-cover sm:h-72"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-low"
                >
                  <ImagePlus size={16} aria-hidden="true" />
                  Ganti foto
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-red-600 shadow-sm transition hover:border-red-200 hover:bg-red-50"
                >
                  <X size={16} aria-hidden="true" />
                  Hapus foto
                </button>
              </div>
              {file && (
                <p className="mt-2 truncate text-xs text-ink-soft">
                  Dipilih: <span className="font-semibold text-ink">{file.name}</span> (
                  {(file.size / 1024).toFixed(0)} KB)
                </p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
                dragging
                  ? "border-brand bg-brand-tint/30"
                  : "border-line bg-surface-low/50 hover:border-brand/50 hover:bg-surface-low"
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand shadow-sm">
                <UploadCloud size={22} aria-hidden="true" />
              </span>
              <span className="mt-3 text-sm font-semibold text-ink">
                Klik untuk memilih foto, atau tarik & lepas ke sini
              </span>
              <span id="image-hint" className="mt-1 text-xs text-ink-soft">
                JPG, PNG, atau WEBP · maksimal 2 MB
              </span>
            </button>
          )}

          {imageError && (
            <p id="image-error" className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {imageError}
            </p>
          )}
        </section>
      </div>

      {/* ===== KOLOM SAMPING ===== */}
      <div className="space-y-5">
        <section className={cardClass}>
          <div className="mb-4">
            <h2 className="font-display text-xl font-semibold text-ink">Publikasi</h2>
            <p className="mt-1 text-[13px] text-ink-soft">Atur status tampil cafe.</p>
          </div>
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            className={selectClass}
            style={{ backgroundImage: selectChevron }}
            aria-invalid={errors.status ? "true" : "false"}
            {...register("status")}
          >
            {CAFE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {CAFE_STATUS_LABEL[status]}
              </option>
            ))}
          </select>
          {errors.status ? (
            <p className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.status.message}
            </p>
          ) : (
            <p className="mt-2 rounded-xl bg-surface-low px-3 py-2 text-xs leading-relaxed text-ink-soft">
              {STATUS_HINTS[statusValue] || STATUS_HINTS.PUBLISHED}
            </p>
          )}
        </section>

        <section className={cardClass}>
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Fasilitas</h2>
              <p className="mt-1 text-[13px] text-ink-soft">Centang fasilitas yang tersedia.</p>
            </div>
            <span className="shrink-0 rounded-full bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
              {selectedFacilities.length} dipilih
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {FACILITIES.map((facility) => {
              const Icon = FACILITY_ICONS[facility.id];
              return (
                <label
                  key={facility.id}
                  htmlFor={`facility-${facility.id}`}
                  className="flex cursor-pointer select-none items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-[13px] font-medium text-ink-soft transition hover:border-brand/40 hover:bg-surface-low has-[:checked]:border-brand has-[:checked]:bg-brand-tint/40 has-[:checked]:text-brand-deep has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/15"
                >
                  <input
                    id={`facility-${facility.id}`}
                    type="checkbox"
                    value={facility.id}
                    className="h-4 w-4 shrink-0 cursor-pointer rounded border-line accent-brand"
                    {...register("facilities")}
                  />
                  {Icon && <Icon size={15} className="shrink-0 opacity-75" aria-hidden="true" />}
                  <span className="leading-snug">{facility.label}</span>
                </label>
              );
            })}
          </div>
          {errors.facilities && (
            <p className={errorClass} role="alert">
              <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
              {errors.facilities.message}
            </p>
          )}
        </section>

        <div className="flex flex-col gap-2.5">
          <button type="submit" disabled={loading} className={`${primaryButtonClass} w-full`}>
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={17} aria-hidden="true" />
                {isEdit ? "Simpan Perubahan" : "Simpan Cafe"}
              </>
            )}
          </button>
          <Link href="/admin/cafes" className={`${secondaryButtonClass} w-full`}>
            Batal
          </Link>
        </div>
      </div>
    </form>
  );
}
