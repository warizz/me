import { Metadata } from "next";
import Link from "next/link";

import ToolsBar from "../../components/ToolsBar";

export const metadata: Metadata = {
  title: "Temperature - Warizz",
  description: "Temperature and humidity around my home",
  robots: "index, follow",
};

export default function TempIndexPage() {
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
            ]}
          />
        </div>
        <h1 style={{ fontSize: 17, fontWeight: 600 }}>
          Temperature{" "}
          <span
            style={{
              color: "var(--muted-foreground, #9a9a9a)",
              fontWeight: 400,
              fontSize: 12,
            }}
          >
            sensors around my home
          </span>
        </h1>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(440px, 1fr))",
            gap: 16,
            marginTop: 16,
          }}
        >
          <div
            style={{
              border: "1px solid #262626",
              borderRadius: 8,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 13, marginBottom: 8 }}>balcony</div>
            <div
              style={{
                fontSize: 12,
                fontFamily: "ui-monospace, monospace",
                color: "var(--muted-foreground, #9a9a9a)",
              }}
            >
              <Link
                href="/temperature/balcony"
                style={{ color: "#e8a33d", cursor: "pointer" }}
              >
                climate dashboard →
              </Link>
              <div style={{ marginTop: 8 }}>
                Aqara T1 sensor · hourly · heatmap year → month → day
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
