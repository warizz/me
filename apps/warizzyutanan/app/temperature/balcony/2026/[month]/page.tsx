import { Metadata } from "next";

import BalconyHeatmap from "../../../../../components/BalconyHeatmap";
import { viewFromSegments } from "../../../../../components/balconyView";
import ToolsBar from "../../../../../components/ToolsBar";
import { parseBalconyCsv } from "../../parseBalconyCsv";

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

const csvPath = `/resource/balcony/balcony.csv`;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Balcony - Warizz",
    description: "Balcony climate — temperature and humidity, hourly",
    robots: "index, follow",
  };
}

export default async function BalconyMonthPage({
  params,
}: {
  params: Promise<{ month: string }>;
}) {
  const { month } = await params;
  const rows = await parseBalconyCsv(csvPath);
  const Y = rows.length
    ? Number(rows[0]!.t.slice(0, 4))
    : new Date().getFullYear();
  const view = viewFromSegments(month, undefined, Y);

  const temps = rows.map((r) => r.temp).filter((v): v is number => v != null);
  const humis = rows.map((r) => r.humi).filter((v): v is number => v != null);

  return (
    <div
      style={{ background: "#0d0d0d", minHeight: "100vh", color: "#e6e6e6" }}
    >
      <main style={{ padding: 20, maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ marginBottom: 16 }}>
          <ToolsBar
            breadcrumbs={[
              { text: "home", href: "/" },
              { text: "temperature", href: "/temperature" },
              { text: "balcony", href: "/temperature/balcony" },
              { text: String(Y), href: `/temperature/balcony/${Y}` },
              { text: `${MON[view.m!]}` },
            ]}
          />
        </div>
        <h1 style={{ fontSize: 17, fontWeight: 600 }}>
          Balcony Climate{" "}
          <span
            style={{
              color: "var(--muted-foreground, #9a9a9a)",
              fontWeight: 400,
              fontSize: 12,
            }}
          >
            Aqara T1 sensor, hourly
          </span>
        </h1>
        <p style={{ color: "var(--muted-foreground, #9a9a9a)", fontSize: 13 }}>
          {Math.min(...temps).toFixed(0)}–{Math.max(...temps).toFixed(0)}°C ·{" "}
          {Math.min(...humis)}–{Math.max(...humis)}% RH · {rows.length} hourly
          readings. Midday peaks above ~40°C are the sensor sitting in direct
          sun, not air temperature.
        </p>
        <div
          style={{
            border: "1px solid #262626",
            borderRadius: 8,
            padding: 14,
            marginBottom: 16,
          }}
        >
          <BalconyHeatmap rows={rows} view={view} />
        </div>
        <p
          style={{
            color: "var(--muted-foreground, #9a9a9a)",
            fontSize: 12,
            marginTop: 16,
          }}
        >
          Click a day to see its hourly charts. Not live.
        </p>
      </main>
    </div>
  );
}
