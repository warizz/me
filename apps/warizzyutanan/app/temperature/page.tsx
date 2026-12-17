import { Metadata } from "next";
import Link from "next/link";

import BlogLayout from "../../components/BlogLayout";

export const metadata: Metadata = {
  title: "Temperature - Warizz",
  description: "Temperature and humidity around my home",
  robots: "index, follow",
};

export default function TempIndexPage() {
  return (
    <BlogLayout
      breadcrumbs={[{ text: "temperature", href: "/temperature" }]}
      h1="Temperature."
    >
      <ul>
        <li>
          <Link href="/temperature/balcony">balcony climate</Link>
        </li>
      </ul>
    </BlogLayout>
  );
}
