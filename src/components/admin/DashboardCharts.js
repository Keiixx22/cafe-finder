"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #eae8e4",
  boxShadow: "0 16px 40px -20px rgba(27,28,26,0.4)",
  fontSize: 12,
  padding: "8px 12px",
};

/** Grafik batang jumlah ulasan per bulan (6 bulan terakhir). */
export function ReviewsBarChart({ data }) {
  const hasData = data.some((item) => item.total > 0);

  return (
    <div className="relative h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eae8e4" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#625d5b", fontSize: 12 }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#625d5b", fontSize: 12 }}
            width={44}
          />
          <Tooltip
            cursor={{ fill: "rgba(194,65,12,0.06)" }}
            contentStyle={tooltipStyle}
            labelStyle={{ color: "#1b1c1a", fontWeight: 600, marginBottom: 2 }}
            formatter={(value) => [`${value} ulasan`, "Jumlah"]}
          />
          <Bar dataKey="total" fill="#c2410c" radius={[8, 8, 0, 0]} maxBarSize={34} />
        </BarChart>
      </ResponsiveContainer>
      {!hasData && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center pb-6 text-sm text-ink-soft/70">
          Belum ada ulasan dalam 6 bulan terakhir
        </p>
      )}
    </div>
  );
}

/** Grafik donat distribusi status cafe. */
export function CafeStatusDonut({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (!total) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-ink-soft/70">
        Belum ada data cafe
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
      <div className="relative h-52 w-full max-w-[220px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={86}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value, name) => [`${value} cafe`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold leading-none text-ink">{total}</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
            Total cafe
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center gap-2.5 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <span className="flex-1 text-ink-soft">{entry.name}</span>
            <span className="font-semibold text-ink">{entry.value}</span>
            <span className="w-11 text-right text-xs text-ink-soft/70">
              {total ? Math.round((entry.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
