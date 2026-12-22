/** Dates are stored as local yyyy-mm-dd strings. */
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours());
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
export const short = (s: string) => (s ? parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "No date");
export const long = (s: string) => (s ? parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Not set");
export const daysUntil = (s: string, from = new Date()) => Math.round((parse(s).getTime() - parse(iso(from)).getTime()) / 86400_000);
export function ago(stamp: string, now = new Date()) {
  const mins = Math.max(0, Math.round((now.getTime() - new Date(stamp).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`;
  return `${Math.round(mins / 1440)} d ago`;
}
