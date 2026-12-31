export default function AdminLoading() {
  return (
    <div className="animate-pulse" role="status" aria-label="Memuat halaman">
      <div className="mb-6 space-y-2.5">
        <div className="h-8 w-56 rounded-xl bg-surface-high" />
        <div className="h-4 w-full max-w-md rounded-lg bg-surface-high/80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl border border-line/70 bg-white/80" />
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="h-80 rounded-2xl border border-line/70 bg-white/80" />
        <div className="h-80 rounded-2xl border border-line/70 bg-white/80" />
      </div>
      <span className="sr-only">Memuat…</span>
    </div>
  );
}
