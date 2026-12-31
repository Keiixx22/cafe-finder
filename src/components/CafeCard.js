import Link from "next/link";
import { formatDistance } from "@/lib/geo";

export default function CafeCard({ cafe, distance }) {
  return (
    <article className="card">
      <div className="card-img">
        <span className="tag mono">Cafe</span>
      </div>
      <div className="card-body">
        <span className="card-district">{cafe.address}</span>
        <h3>
          <Link href={`/cafe/${cafe.slug}`}>{cafe.name}</Link>
        </h3>
        {distance != null && (
          <p className="desc" style={{ fontWeight: 600, color: "var(--ink)" }}>
            Jarak: {formatDistance(distance)} (garis lurus)
          </p>
        )}
        <div className="pills">
          {cafe.lat && (
            <span className="pill">LAT: {Number(cafe.lat).toFixed(4)}</span>
          )}
          {cafe.lng && (
            <span className="pill">LNG: {Number(cafe.lng).toFixed(4)}</span>
          )}
          <span className="pill">Status: Belum ada laporan</span>
        </div>
        <div className="card-meta">
          <span>
            <span className="stars">★ {cafe.rating || 4.8}</span> ({cafe.reviews || 120} reviews)
          </span>
          <span className="mono">{cafe.id ? `ID #${cafe.id}` : "Specialty"}</span>
        </div>
      </div>
    </article>
  );
}
