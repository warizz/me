// Shared balcony URL<->view mapping. Plain module (no "use client") so both
// server pages and the client heatmap can use it.

export type BalconyView = { d: null | number; m: null | number };

// day-of-year from month (0-11) + day-of-month
export function dayNum(m: number, dayOfMonth: number, Y: number) {
  return Math.floor(
    (Number(new Date(Y, m, dayOfMonth)) - Number(new Date(Y, 0, 1))) / 86400000,
  );
}

// view from URL segments: /balcony (year), /balcony/[month] (month, 1-12),
// /balcony/[month]/[day] (day, 1-31). null = that level not selected.
export function viewFromSegments(
  month: string | undefined,
  day: string | undefined,
  year: number,
): BalconyView {
  const m = month ? Number(month) - 1 : null;
  if (m == null || Number.isNaN(m) || m < 0 || m > 11) {
    return { m: null, d: null };
  }
  if (day) {
    const dd = Number(day);
    if (!Number.isNaN(dd) && dd >= 1 && dd <= 31) {
      return { m, d: dayNum(m, dd, year) };
    }
  }
  return { m, d: null };
}
