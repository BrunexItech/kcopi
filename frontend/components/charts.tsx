type DayPoint = { date: string; count: number };
type NamedPoint = { name: string; count: number };

const DAY_LABEL = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" });

export function LineChart({ data, color, height = 160 }: { data: DayPoint[]; color: string; height?: number }) {
  if (data.length === 0) return null;
  const width = 560;
  const padX = 8;
  const padTop = 16;
  const padBottom = 24;
  const max = Math.max(1, ...data.map((d) => d.count));
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: padX + i * stepX,
    y: padTop + plotH - (d.count / max) * plotH,
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${padTop + plotH} L${points[0].x.toFixed(1)},${padTop + plotH} Z`;

  // Show at most ~5 x-axis labels to avoid crowding.
  const labelEvery = Math.max(1, Math.ceil(data.length / 5));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Trend over time">
      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1={padX}
          x2={width - padX}
          y1={padTop + plotH * f}
          y2={padTop + plotH * f}
          stroke="var(--color-line)"
          strokeWidth={1}
        />
      ))}
      <path d={areaPath} fill={color} opacity={0.12} />
      <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={p.count > 0 ? 3 : 0} fill={color} />
          <circle cx={p.x} cy={p.y} r={8} fill="transparent">
            <title>{`${DAY_LABEL(p.date)}: ${p.count}`}</title>
          </circle>
          {i % labelEvery === 0 && (
            <text x={p.x} y={height - 4} fontSize={10} textAnchor="middle" fill="var(--color-ink-soft)">
              {DAY_LABEL(p.date)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function BarChart({ data, color }: { data: NamedPoint[]; color: string }) {
  if (data.length === 0) {
    return <p className="text-sm text-[var(--color-ink-soft)]">No data yet.</p>;
  }
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.name}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="truncate">{d.name}</span>
            <span className="font-medium text-[var(--color-ink-soft)]">{d.count}</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--color-line)]">
            <div
              className="h-2 rounded-full"
              style={{ width: `${Math.max(4, (d.count / max) * 100)}%`, backgroundColor: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const STATUS_COLOR: Record<string, string> = {
  new: "#257de0",
  contacted: "#f2a600",
  closed: "#008a17",
};

export function StatusBreakdown({ data }: { data: NamedPoint[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) {
    return <p className="text-sm text-[var(--color-ink-soft)]">No enquiries yet.</p>;
  }
  return (
    <div className="space-y-3">
      {data.map((d) => {
        const pct = Math.round((d.count / total) * 100);
        const color = STATUS_COLOR[d.name] || "#6a4ce2";
        return (
          <div key={d.name}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 capitalize">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                {d.name}
              </span>
              <span className="font-medium text-[var(--color-ink-soft)]">
                {d.count} ({pct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--color-line)]">
              <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
