"use client";

import { useRef, useState } from "react";

type Day = [srMin: number, ssMin: number, label: string];

const W = 860;
const H = 360;
const L = 60;
const R = 12;
const T = 14;
const B = 24;
const SPAN = 40; // y-axis: +/- minutes from the annual average

function fmt(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default function DaylightChart({ days }: { days: Day[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hi, setHi] = useState<number | null>(null);

  const N = days.length;
  const mSr = days.reduce((a, d) => a + d[0], 0) / N;
  const mSs = days.reduce((a, d) => a + d[1], 0) / N;
  const x = (i: number) => L + ((W - L - R) * i) / (N - 1);
  const y = (v: number) => T + ((H - T - B) * (v + SPAN)) / (2 * SPAN);
  const path = (get: (i: number) => number) =>
    days
      .map(
        (_, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(get(i)).toFixed(1)}`,
      )
      .join(" ");
  const srPath = path((i) => days[i]![0] - mSr);
  const ssPath = path((i) => days[i]![1] - mSs);

  const months: Array<[number, string]> = [];
  days.forEach((d, i) => {
    const m = d[2]!.split(" ")[0]!;
    if (months.length === 0 || months[months.length - 1]![1] !== m)
      months.push([i, m]);
  });

  let eSr = 0;
  let lSr = 0;
  let eSs = 0;
  let lSs = 0;
  days.forEach((d, i) => {
    if (d[0] < days[eSr]![0]) eSr = i;
    if (d[0] > days[lSr]![0]) lSr = i;
    if (d[1] < days[eSs]![1]) eSs = i;
    if (d[1] > days[lSs]![1]) lSs = i;
  });
  const callouts = [
    {
      i: eSr,
      dev: days[eSr]![0] - mSr,
      text: `earliest sunrise ${fmt(days[eSr]![0])}`,
    },
    {
      i: lSr,
      dev: days[lSr]![0] - mSr,
      text: `latest sunrise ${fmt(days[lSr]![0])}`,
    },
    {
      i: eSs,
      dev: days[eSs]![1] - mSs,
      text: `earliest sunset ${fmt(days[eSs]![1])}`,
    },
    {
      i: lSs,
      dev: days[lSs]![1] - mSs,
      text: `latest sunset ${fmt(days[lSs]![1])}`,
    },
  ];

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const s = r.width / W;
    const mx = (e.clientX - r.left) / s;
    const i = Math.round(((mx - L) / (W - L - R)) * (N - 1));
    setHi(Math.max(0, Math.min(N - 1, i)));
  };

  const hover =
    hi === null
      ? null
      : (() => {
          const d = days[hi]!;
          const dl = d[1] - d[0];
          const lines = [
            `${d[2]} 2026`,
            `sunrise ${fmt(d[0])}`,
            `sunset ${fmt(d[1])}`,
            `day length ${Math.floor(dl / 60)}h ${String(dl % 60).padStart(2, "0")}m`,
          ];
          const cx = x(hi);
          const tx = cx > W - 180 ? cx - 168 : cx + 10;
          return { cx, cySr: y(d[0] - mSr), cySs: y(d[1] - mSs), tx, lines };
        })();

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      style={{ display: "block", width: "100%", height: "auto" }}
      onMouseMove={onMove}
      onMouseLeave={() => setHi(null)}
      role="img"
      aria-label="Sunrise and sunset deviation from the annual average across 2026, Bangkok"
    >
      {[-30, -20, -10, 0, 10, 20, 30].map((g) => (
        <g key={g}>
          <line
            x1={L}
            x2={W - R}
            y1={y(g)}
            y2={y(g)}
            stroke={g === 0 ? "#3a3a42" : "#222228"}
            strokeDasharray={g === 0 ? "4 4" : undefined}
          />
          <text x={10} y={y(g) + 3} fill="#7a766f" fontSize={9}>
            {g > 0 ? `+${g}` : g}m
          </text>
        </g>
      ))}
      {months.map(([mi, m]) => (
        <g key={m}>
          <line x1={x(mi)} x2={x(mi)} y1={T} y2={H - B} stroke="#26262c" />
          <text x={x(mi) + 3} y={H - 4} fill="#7a766f" fontSize={10}>
            {m}
          </text>
        </g>
      ))}
      <path d={srPath} fill="none" stroke="#ffd27a" strokeWidth={2} />
      <path d={ssPath} fill="none" stroke="#ff7a59" strokeWidth={2} />
      <g>
        <line
          x1={W - 170}
          x2={W - 150}
          y1={T + 6}
          y2={T + 6}
          stroke="#ffd27a"
          strokeWidth={2}
        />
        <text x={W - 145} y={T + 9} fill="#9a968f" fontSize={10}>
          sunrise
        </text>
        <line
          x1={W - 110}
          x2={W - 90}
          y1={T + 6}
          y2={T + 6}
          stroke="#ff7a59"
          strokeWidth={2}
        />
        <text x={W - 85} y={T + 9} fill="#9a968f" fontSize={10}>
          sunset
        </text>
      </g>
      {callouts.map((c) => {
        const right = x(c.i) > W * 0.55;
        const cx = right ? x(c.i) - 8 : x(c.i) + 8;
        return (
          <g key={c.text}>
            <circle
              cx={x(c.i)}
              cy={y(c.dev)}
              r={4}
              fill="#0d0d0d"
              stroke="#fff"
              strokeWidth={1.5}
            />
            <text
              x={cx}
              y={y(c.dev) - 6}
              fill="#e8e6e3"
              fontSize={11}
              textAnchor={right ? "end" : "start"}
            >
              {c.text}
            </text>
            <text
              x={cx}
              y={y(c.dev) + 7}
              fill="#7a766f"
              fontSize={10}
              textAnchor={right ? "end" : "start"}
            >
              {days[c.i]![2]}
            </text>
          </g>
        );
      })}
      {hover && (
        <g>
          <line
            x1={hover.cx}
            x2={hover.cx}
            y1={T}
            y2={H - B}
            stroke="#4a4a52"
          />
          <circle cx={hover.cx} cy={hover.cySr} r={4} fill="#ffd27a" />
          <circle cx={hover.cx} cy={hover.cySs} r={4} fill="#ff7a59" />
          <g transform={`translate(${hover.tx}, ${T + 8})`}>
            <rect
              width={158}
              height={70}
              rx={6}
              fill="#16161c"
              stroke="#33333b"
            />
            {hover.lines.map((l, k) => (
              <text
                key={l}
                x={8}
                y={18 + k * 16}
                fill={
                  k === 0
                    ? "#e8e6e3"
                    : k === 1
                      ? "#ffd27a"
                      : k === 2
                        ? "#ff7a59"
                        : "#9a968f"
                }
                fontSize={11}
              >
                {l}
              </text>
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}
