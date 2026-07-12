export function money(n: number | string | null | undefined, currency = "USD") {
  const v = typeof n === "string" ? Number(n) : (n ?? 0);
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(isFinite(v) ? v : 0);
}
export function crypto(n: number | string | null | undefined, digits = 6) {
  const v = typeof n === "string" ? Number(n) : (n ?? 0);
  return (isFinite(v) ? v : 0).toLocaleString("en-US", { maximumFractionDigits: digits });
}
export function timeAgo(iso: string) {
  const d = new Date(iso).getTime();
  const s = Math.floor((Date.now() - d) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400) return `${Math.floor(s/3600)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
