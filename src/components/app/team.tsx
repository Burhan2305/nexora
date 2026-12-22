import { cn } from "@/lib/utils";

export function Workload({ open, capacity }: { open: number; capacity: number }) {
  const pct = Math.round((open / Math.max(1, capacity)) * 100);
  const level = pct > 90 ? "At capacity" : pct > 55 ? "Busy" : "Available";
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="text-grey">{open} open of {capacity}</span><span className={cn("font-semibold", pct > 90 ? "text-bad" : pct > 55 ? "text-warn" : "text-good")}>{level}</span></div>
      <div role="progressbar" aria-label="Workload" aria-valuenow={Math.min(100, pct)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className={cn("h-full rounded-full transition-[width] duration-700", pct > 90 ? "bg-bad" : pct > 55 ? "bg-[#e0b100]" : "bg-good")} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}
