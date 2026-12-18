import { Metadata } from "next";

import BalconyHeatmap from "../../../../../../components/BalconyHeatmap";
import { viewFromSegments } from "../../../../../../components/balconyView";
import EconChart from "../../../../../../components/EconChart";
import ToolsBar from "../../../../../../components/ToolsBar";
import { parseBalconyCsv } from "../../../parseBalconyCsv";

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

export default async function BalconyDayPage({
  params,
}: {
  params: Promise<{ day: string; month: string }>;
}) {
  const { month, day } = await params;
  const rows = await parseBalconyCsv(csvPath);
  const Y = rows.length
    ? Number(rows[0]!.t.slice(0, 4))
    : new Date().getFullYear();
  const view = viewFromSegments(month, day, Y);

  // only the selected day's hours feed the charts
  const dayRows =
    view.m != null && day
      ? rows.filter((r) => {
          const mo = Number(r.t.slice(5, 7)) - 1;
          const dd = Number(r.t.slice(8, 10));
          return mo === view.m && String(dd) === day;
        })
      : rows;
  const tempPts = dayRows
    .filter((r) => r.temp != null)
    .map(
      (r) =>
        [r.t.slice(11, 16) || `${r.t.slice(11, 13)}:00`, r.temp as number] as [
          string,
          number,
        ],
    );
  const humiPts = dayRows
    .filter((r) => r.humi != null)
    .map(
      (r) =>
        [r.t.slice(11, 16) || `${r.t.slice(11, 13)}:00`, r.humi as number] as [
          string,
          number,
        ],
    );

  const temps = tempPts.map(([, v]) => v);
  const humis = humiPts.map(([, v]) => v);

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
              {
                text: `${MON[view.m!]}`,
                href: `/temperature/balcony/${Y}/${view.m! + 1}`,
              },
              {
                text: `${Number(day)}`,
                href: `/temperature/balcony/${Y}/${view.m! + 1}/${Number(day)}`,
              },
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
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(440px, 1fr))",
            gap: 16,
          }}
        >
          <div
            style={{
              border: "1px solid #262626",
              borderRadius: 8,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 13, marginBottom: 8 }}>
              Temperature (°C)
            </div>
            <EconChart vals={tempPts} color="#f87171" />
          </div>
          <div
            style={{
              border: "1px solid #262626",
              borderRadius: 8,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 13, marginBottom: 8 }}>Humidity (% RH)</div>
            <EconChart vals={humiPts} color="#60a5fa" />
          </div>
        </div>
        <p
          style={{
            color: "var(--muted-foreground, #9a9a9a)",
            fontSize: 12,
            marginTop: 16,
          }}
        >
          Heatmap year fills in as the hourly logger accumulates data. Charts
          show the last 7 days from Aqara cloud via their MCP API; refreshed
          manually. Not live.
        </p>
      </main>
    </div>
  );
}
