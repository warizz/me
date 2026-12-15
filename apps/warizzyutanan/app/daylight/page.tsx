import ToolsBar from "../../components/ToolsBar";
import rawData from "./data.json";
import DaylightChart from "./DaylightChart";

export const metadata = {
  title: "daylight chart",
  description: "How sunrise and sunset move through the year in Bangkok.",
  robots: "index, follow",
};

const DAYS = rawData as Array<[number, number, string]>;

export default function DaylightPage() {
  return (
    <div
      style={{
        background: "#0d0d0d",
        minHeight: "100vh",
        color: "#e6e6e6",
      }}
    >
      <main
        style={{
          padding: "20px",
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <div style={{ marginBottom: 16 }}>
          <ToolsBar
            breadcrumbs={[
              { text: "home", href: "/" },
              { text: "daylight", href: "/daylight" },
            ]}
          />
        </div>
        <h1 style={{ fontSize: 17, fontWeight: 600 }}>
          Daylight Chart{" "}
          <span
            style={{
              color: "var(--muted-foreground, #9a9a9a)",
              fontWeight: 400,
              fontSize: 12,
            }}
          >
            how sunrise &amp; sunset swing through the year
          </span>
        </h1>
        <p
          style={{
            color: "var(--muted-foreground, #9a9a9a)",
            fontSize: 11,
            fontFamily: "ui-monospace, monospace",
            marginTop: 4,
          }}
        >
          Bangkok · 2026 · vertical axis = minutes earlier/later than the annual
          average — the pattern repeats every year (no DST, UTC+7 since 1922).
          Hover for exact times.
        </p>
        <DaylightChart days={DAYS} />
      </main>
    </div>
  );
}
