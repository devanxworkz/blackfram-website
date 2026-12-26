import { useId, useMemo, useState } from 'react';
import { formatNumber } from '../lib/format';

export interface TrafficPoint {
  day: string;
  views: number;
  clicks?: number;
}

interface TrafficChartProps {
  data: TrafficPoint[];
  days: number;
  showClicks?: boolean;
  ariaLabel?: string;
}

function padDailySeries(data: TrafficPoint[], days: number): TrafficPoint[] {
  const map = new Map<string, TrafficPoint>();
  for (const row of data) {
    map.set(row.day.slice(0, 10), row);
  }
  const today = new Date();
  const out: TrafficPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const existing = map.get(key);
    out.push({
      day: key,
      views: existing?.views ?? 0,
      clicks: existing?.clicks ?? 0,
    });
  }
  return out;
}

function formatShortDate(isoDay: string): string {
  const d = new Date(`${isoDay}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDay.slice(5);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0]!.x} ${pts[0]!.y}`;
  let d = `M ${pts[0]!.x} ${pts[0]!.y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i]!;
    const p1 = pts[i + 1]!;
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function TrafficChart({
  data,
  days,
  showClicks = false,
  ariaLabel = 'Traffic chart',
}: TrafficChartProps) {
  const gradId = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => padDailySeries(data, Math.max(2, days)), [data, days]);

  const width = 640;
  const height = 190;
  const padLeft = 34;
  const padRight = 12;
  const topY = 18;
  const bottomY = 162;
  const usableW = width - padLeft - padRight;
  const usableH = bottomY - topY;

  const rawMax = Math.max(
    1,
    ...series.map((d) => Math.max(d.views, showClicks ? (d.clicks ?? 0) : 0)),
  );
  // Round up slightly for clean mid-tick
  const maxVal = rawMax <= 4 ? 4 : Math.ceil(rawMax / 2) * 2;
  const midVal = Math.round(maxVal / 2);

  const toCoords = (vals: number[]) =>
    vals.map((v, i) => ({
      x: Number((padLeft + (i / Math.max(1, vals.length - 1)) * usableW).toFixed(1)),
      y: Number((bottomY - (v / maxVal) * usableH).toFixed(1)),
    }));

  const viewPts = toCoords(series.map((d) => d.views));
  const clickPts = showClicks ? toCoords(series.map((d) => d.clicks ?? 0)) : [];

  const viewLine = buildSmoothPath(viewPts);
  const viewArea =
    viewPts.length > 0
      ? `${viewLine} L ${viewPts[viewPts.length - 1]!.x} ${bottomY} L ${viewPts[0]!.x} ${bottomY} Z`
      : '';
  const clickLine = showClicks ? buildSmoothPath(clickPts) : '';

  const activeIdx = hoverIdx !== null && series[hoverIdx] ? hoverIdx : null;
  const activePoint = activeIdx !== null ? series[activeIdx]! : null;
  const activeViewCoord = activeIdx !== null ? viewPts[activeIdx]! : null;
  const activeClickCoord = activeIdx !== null && showClicks ? clickPts[activeIdx]! : null;

  const firstLabel = formatShortDate(series[0]?.day ?? '');
  const midLabel = formatShortDate(series[Math.floor(series.length / 2)]?.day ?? '');
  const lastLabel = formatShortDate(series[series.length - 1]?.day ?? '');

  return (
    <div className="relative w-full select-none">
      {activePoint && activeViewCoord && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-md border border-border bg-contrast-panel px-2.5 py-1.5 text-[11px] text-on-contrast-panel shadow-md"
          style={{
            left: `${Math.min(88, Math.max(14, (activeViewCoord.x / width) * 100))}%`,
          }}
        >
          <div className="font-mono text-[10px] text-contrast-panel-muted">
            {formatShortDate(activePoint.day)}
          </div>
          <div className="flex items-center gap-2.5 font-mono tabular-nums">
            <span>{formatNumber(activePoint.views)} views</span>
            {showClicks && (
              <span className="text-[#f6b698]">{formatNumber(activePoint.clicks ?? 0)} clicks</span>
            )}
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={`views-grad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y-axis labels */}
        {[
          { y: topY, label: formatNumber(maxVal), dashed: true },
          { y: (topY + bottomY) / 2, label: formatNumber(midVal), dashed: true },
          { y: bottomY, label: '0', dashed: false },
        ].map((tick) => (
          <g key={tick.y}>
            <text
              x={padLeft - 8}
              y={tick.y + 3}
              textAnchor="end"
              className="fill-ink-muted font-mono text-[10px]"
            >
              {tick.label}
            </text>
            <line
              x1={padLeft}
              y1={tick.y}
              x2={width - padRight}
              y2={tick.y}
              stroke="var(--color-border)"
              strokeDasharray={tick.dashed ? '3 3' : undefined}
            />
          </g>
        ))}

        {/* Area fill & curves */}
        {viewArea && <path d={viewArea} fill={`url(#views-grad-${gradId})`} />}
        {viewLine && (
          <path
            d={viewLine}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {showClicks && clickLine && (
          <path
            d={clickLine}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 3"
          />
        )}

        {/* Active hover crosshair & dots */}
        {activeViewCoord && (
          <>
            <line
              x1={activeViewCoord.x}
              y1={topY}
              x2={activeViewCoord.x}
              y2={bottomY}
              stroke="var(--color-border-strong)"
              strokeDasharray="2 2"
            />
            <circle
              cx={activeViewCoord.x}
              cy={activeViewCoord.y}
              r="4.5"
              fill="var(--color-accent)"
              stroke="var(--color-elevated)"
              strokeWidth="2"
            />
          </>
        )}
        {activeClickCoord && (
          <circle
            cx={activeClickCoord.x}
            cy={activeClickCoord.y}
            r="4"
            fill="var(--color-ink)"
            stroke="var(--color-elevated)"
            strokeWidth="2"
          />
        )}

        {/* End dot when not hovering */}
        {!activeViewCoord && viewPts.length > 0 && (
          <circle
            cx={viewPts[viewPts.length - 1]!.x}
            cy={viewPts[viewPts.length - 1]!.y}
            r="4"
            fill="var(--color-accent)"
            stroke="var(--color-elevated)"
            strokeWidth="2"
          />
        )}

        {/* Interactive hit columns for hover & tap */}
        {series.map((pt, i) => {
          const colW = usableW / series.length;
          const x = padLeft + i * colW;
          return (
            <rect
              key={pt.day}
              x={x}
              y={topY}
              width={Math.max(colW, 8)}
              height={usableH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(i)}
              onClick={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>

      <div
        className="flex items-center justify-between pt-2 font-mono text-mono-sm text-ink-muted"
        style={{ paddingLeft: `${(padLeft / width) * 100}%`, paddingRight: `${(padRight / width) * 100}%` }}
      >
        <span>{firstLabel}</span>
        <span>{midLabel}</span>
        <span>{lastLabel}</span>
      </div>
    </div>
  );
}
