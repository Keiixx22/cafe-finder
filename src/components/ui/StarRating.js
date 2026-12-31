import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Bintang rating read-only (0–5). */
export function StarRating({ value = 0, size = 14, className }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={`Rating ${Number(value || 0).toFixed(1)} dari 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          strokeWidth={1.75}
          className={n <= rounded ? "fill-amber text-amber" : "fill-transparent text-line"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
