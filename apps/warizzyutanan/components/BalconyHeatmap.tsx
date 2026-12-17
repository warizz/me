"use client";

import { useState } from "react";

type Row = { t: string; temp: number | null; humi: number | null };

type Metric = {
  col: (v: number, min: number, max: number) => string;
  get: (d: number, h: number) => number | null;
  max: number;
  min: number;
  name: string;
  unit: string;
};

const MON = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const pad = (n: number) => String(n).padStart(2, "0");

function stops(arr: number[][]) {
  return (v: number, min: number, max: number) => {
    const t = Math.min(1, Math.max(0, (v - min) / (max - min)));
    const x = t * (arr.length - 1);
    const i = Math.min(arr.length - 2, Math.floor(x));
    const f = x - i;
    const c = arr[i]!.map((a, j) => Math.round(a + f * (arr[i + 1]![j]! - a)));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
}

const TC = stops([
  [58, 120, 190],
  [80, 160, 190],
  [70, 190, 150],
  [230, 190, 80],
  [245, 95, 55],
]);
const HC = stops([
  [225, 170, 70],
  [190, 190, 95],
  [120, 190, 150],
  [85, 155, 205],
  [70, 110, 195],
]);

// Daily mean with null-safe reduce
function dayMean(rows: Row[], d: number, key: "temp" | "humi") {
  const day = rows.filter((r) => dayIndex(r.t) === d);
  const vals = day.map((r) => r[key]).filter((v): v is number => v != null);
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

// day-of-year index from "YYYY-MM-DDTHH"
function dayIndex(t: string) {
  const [date] = t.split("T");
  const [y, m, d] = date.split("-").map(Number);
  return Math.floor(
    (Number(new Date(y!, m! - 1, d!)) - Number(new Date(y!, 0, 1))) / 86400000,
  );
}

export default function BalconyHeatmap({ rows }: { rows: Row[] }) {
  const [metric, setMetric] = useState<"t" | "h">("t");
  const [scale, setScale] = useState<{
    d: null | number;
    m: null | number;
  }>({ d: null, m: null });
  const [hover, setHover] = useState<string | null>(null);

  if (!rows.length) return null;

  const Y = Number(rows[0]!.t.slice(0, 4));
  const days = new Map<number, Map<number, Row>>();
  for (const r of rows) {
    const d = dayIndex(r.t);
    const h = Number(r.t.slice(11, 13));
    if (!days.has(d)) days.set(d, new Map());
    days.get(d)!.set(h, r);
  }
  const dayCount = Math.max(...[...days.keys()]) + 1;
  const realDay = (d: number) => days.has(d);

  const MET: Record<"t" | "h", Metric> = {
    t: {
      name: "Temperature",
      unit: "°C",
      min: 20,
      max: 44,
      col: TC,
      get: (d, h) => days.get(d)?.get(h)?.temp ?? null,
    },
    h: {
      name: "Humidity",
      unit: "%",
      min: 30,
      max: 95,
      col: HC,
      get: (d, h) => days.get(d)?.get(h)?.humi ?? null,
    },
  };
  const M = MET[metric];
  const fmtDay = (d: number) =>
    `${new Date(Y, 0, 1 + d).getDate()} ${MON[new Date(Y, 0, 1 + d).getMonth()]}`;

  // dynamic color range over visible days
  const visibleDays =
    scale.m == null
      ? Array.from({length: dayCount}, (_, i) => i)
      : scale.d == null
        ? Array.from({length: new Date(Y, scale.m! + 1, 0).getDate()}, (_, i) =>
            Math.floor(
              (Number(new Date(Y, scale.m!, 1 + i)) -
                Number(new Date(Y, 0, 1))) /
                86400000,
            ),
          )
        : [scale.d];
  const vals: number[] = [];
  for (const d of visibleDays) {
    for (let h = 0; h < 24; h++) {
      const v = M.get(d, h);
      if (v != null) vals.push(v);
    }
  }
  const hasData = vals.length > 0;
  const lo = hasData ? Math.floor(Math.min(...vals)) : M.min;
  const hi = hasData ? Math.ceil(Math.max(...vals)) : M.max;
  const VR = lo === hi ? [lo - 1, hi + 1] : [lo, hi];
  const col = (v: number) => M.col(v, VR[0]!, VR[1]!);

  const cellStyle = (v: number | null): React.CSSProperties => ({
    background: v == null ? "#191919" : col(v),
    borderRadius: 2,
    cursor: "pointer",
    minHeight: scale.d != null ? 56 : scale.m != null ? 18 : 24,
  });

  const monthMean = (m: number) => {
    const dd = Array.from({length: new Date(Y, m + 1, 0).getDate()}, (_, i) =>
      Math.floor((Number(new Date(Y, m, 1 + i)) - Number(new Date(Y, 0, 1))) / 86400000),
    );
    const vs = dd
      .map((d) => dayMean(rows, d, metric === "t" ? "temp" : "humi"))
      .filter((v): v is number => v != null);
    return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
  };

  const renderCell = (d: number, h: number, key: string) => {
    const v = M.get(d, h);
    const label = `${fmtDay(d)} ${pad(h)}:00${
      v != null ? ` · ${v}${M.unit}` : " · no data"
    }`;
    return (
      <div
        key={key}
        style={{
          ...cellStyle(v),
          ...(realDay(d) && scale.m == null ? { outline: "1px solid rgba(255,255,255,.4)" } : {}),
        }}
        title={label}
        onClick={() => {
          if (!realDay(d)) return;
          if (scale.m == null) {
            setScale({ m: new Date(Y, 0, 1 + d).getMonth(), d: null });
          } else if (scale.d == null) {
            setScale({ m: scale.m, d });
          }
        }}
        onMouseEnter={() => setHover(label)}
        onMouseLeave={() => setHover(null)}
      />
    );
  };

  const yearCell = (d: number, key: string) => {
    const v =
      metric === "t" ? dayMean(rows, d, "temp") : dayMean(rows, d, "humi");
    const label = `${fmtDay(d)}${
      v != null ? ` · ${v.toFixed(1)}${M.unit} (day mean)` : " · no data"
    }`;
    return (
      <div
        key={key}
        style={{
          ...cellStyle(v),
          ...(realDay(d) ? { outline: "1px solid rgba(255,255,255,.4)" } : {}),
        }}
        title={label}
        onClick={() => {
          if (!realDay(d)) return;
          setScale({ m: new Date(Y, 0, 1 + d).getMonth(), d: null });
        }}
        onMouseEnter={() => setHover(label)}
        onMouseLeave={() => setHover(null)}
      />
    );
  };


  return (
    <div>
      <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
        {(["t", "h"] as const).map((k) => (
          <div
            key={k}
            onClick={() => setMetric(k)}
            style={{
              padding: "4px 14px",
              border: "1px solid #262626",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 12,
              background: metric === k ? "#1a1a1a" : "#111",
              color: metric === k ? "#e6e6e6" : "#9a9a9a",
              borderColor: metric === k ? "#555" : "#262626",
            }}
          >
            {MET[k].name}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          gap: 6,
          alignItems: "center",
          fontFamily: "ui-monospace, monospace",
          fontSize: 12,
          marginBottom: 6,
          flexWrap: "wrap",
        }}
      >
        {scale.m != null && (
          <a
            onClick={() => setScale({ m: null, d: null })}
            style={{ color: "#e8a33d", cursor: "pointer" }}
          >
            {Y}
          </a>
        )}
        {scale.m != null && <span style={{ color: "#9a9a9a" }}>/</span>}
        {scale.d != null && (
          <a
            onClick={() => setScale({ m: scale.m, d: null })}
            style={{ color: "#e8a33d", cursor: "pointer" }}
          >
            {MON[scale.m!]}
          </a>
        )}
        {scale.d != null && <span style={{ color: "#9a9a9a" }}>/</span>}
        <span style={{ color: "#e6e6e6" }}>
          {scale.d != null
            ? fmtDay(scale.d)
            : scale.m != null
              ? `${MON[scale.m]} ${Y}`
              : `${Y}`}
        </span>
      </div>

      <div
        style={{
          color: "#9a9a9a",
          fontSize: 11,
          fontFamily: "ui-monospace, monospace",
          marginBottom: 10,
          minHeight: 16,
        }}
      >
        {hover ??
          (scale.d != null
            ? `hourly · ${VR[0]}–${VR[1]}${M.unit}`
            : scale.m != null
              ? `days × hours · ${VR[0]}–${VR[1]}${M.unit} · click a day`
              : `daily means · ${VR[0]}–${VR[1]}${M.unit} · outlined = real data · click a day`)}
      </div>

      {/* hour header */}
      {scale.m != null && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "84px repeat(24, 1fr)",
            gap: 2,
            marginBottom: 2,
          }}
        >
          <div />
          {Array.from({length: 24}, (_, h) => (
            <div
              key={h}
              style={{
                fontSize: 10,
                fontFamily: "ui-monospace, monospace",
                color: "#9a9a9a",
                textAlign: "center",
              }}
            >
              {h % 3 === 0 ? pad(h) : ""}
            </div>
          ))}
        </div>
      )}

      {scale.d != null ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(24, 1fr)",
            gap: 2,
          }}
        >
          {Array.from({length: 24}, (_, h) => renderCell(scale.d!, h, `d${h}`))}
        </div>
      ) : scale.m != null ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "84px repeat(24, 1fr)",
            gap: 2,
          }}
        >
          {Array.from({length: new Date(Y, scale.m! + 1, 0).getDate()}, (_, i) => {
            const d = Math.floor(
              (Number(new Date(Y, scale.m!, 1 + i)) -
                Number(new Date(Y, 0, 1))) /
                86400000,
            );
            return [
              <div
                key={`l${i}`}
                style={{
                  fontSize: 10,
                  fontFamily: "ui-monospace, monospace",
                  color: "#9a9a9a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: 6,
                }}
              >
                {pad(i + 1)} {MON[scale.m!]}
              </div>,
              ...Array.from({length: 24}, (_, h) =>
                renderCell(d, h, `m${i}-${h}`),
              ),
            ];
          })}
        </div>
      ) : (
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "34px repeat(31, 1fr)",
              gap: 2,
              marginBottom: 2,
            }}
          >
            <div />
            {Array.from({length: 31}, (_, i) => (
              <div
                key={i}
                style={{
                  fontSize: 10,
                  fontFamily: "ui-monospace, monospace",
                  color: "#9a9a9a",
                  textAlign: "center",
                }}
              >
                {i % 2 ? i + 1 : ""}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "34px repeat(31, 1fr)",
              gap: 2,
            }}
          >
            {Array.from({length: 12}, (_, m) => [
              <div
                key={`ml${m}`}
                onClick={() => {
                  const mm = monthMean(m);
                  if (mm == null) return;
                  setScale({ m, d: null });
                }}
                style={{
                  fontSize: 10,
                  fontFamily: "ui-monospace, monospace",
                  color: monthMean(m) != null ? "#e8a33d" : "#5a5a5a",
                  cursor: monthMean(m) != null ? "pointer" : "default",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: 6,
                }}
              >
                {MON[m]}
              </div>,
              ...Array.from({length: new Date(Y, m + 1, 0).getDate()}, (_, i) => {
                const d = Math.floor(
                  (Number(new Date(Y, m, 1 + i)) - Number(new Date(Y, 0, 1))) /
                    86400000,
                );
                return yearCell(d, `y${m}-${i}`);
              }),
              ...Array.from(
                {length: 31 - new Date(Y, m + 1, 0).getDate()},
                (_, i) => <div key={`pad${m}-${i}`} />,
              ),
            ])}
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 2, marginTop: 12, alignItems: "center" }}>
        <span
          style={{
            fontSize: 10,
            color: "#9a9a9a",
            fontFamily: "ui-monospace, monospace",
            margin: "0 6px",
          }}
        >
          {VR[0]}
          {M.unit}
        </span>
        {Array.from({length: 12}, (_, i) => (
          <i
            key={i}
            style={{
              width: 14,
              height: 10,
              borderRadius: 2,
              display: "inline-block",
              background: M.col(
                VR[0]! + (i / 11) * (VR[1]! - VR[0]!),
                VR[0]!,
                VR[1]!,
              ),
            }}
          />
        ))}
        <span
          style={{
            fontSize: 10,
            color: "#9a9a9a",
            fontFamily: "ui-monospace, monospace",
            margin: "0 6px",
          }}
        >
          {VR[1]}
          {M.unit}
        </span>
      </div>
    </div>
  );
}
