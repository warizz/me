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
    <>
      <ToolsBar
        className="mb-3 lg:mb-2"
        breadcrumbs={[
          { text: "home", href: "/" },
          { text: "temperature", href: "/temperature" },
        ]}
      />
      <div>
        <h1>Temperature.</h1>
        <ul>
          <li>
            <Link href="/temperature/balcony">balcony climate</Link>
          </li>
        </ul>
      </div>
    </>
  );
}
