import { redirect } from "next/navigation";

import { parseBalconyCsv } from "./parseBalconyCsv";

// /temperature/balcony -> latest year with data
export default async function BalconyRedirectPage() {
  const rows = await parseBalconyCsv(`/resource/balcony/balcony.csv`);
  const year = rows.length
    ? rows[rows.length - 1]!.t.slice(0, 4)
    : String(new Date().getFullYear());
  redirect(`/temperature/balcony/${year}`);
}
