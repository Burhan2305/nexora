import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { daysUntil } from "./dates";
import type { Project, Task, Workspace } from "./types";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;
export const compact = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);
export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const initials = (name: string) => name.replace(/^Dr\.\s*/, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export const progress = (p: Project, tasks: Task[]) => {
  if (p.status === "Completed") return 100;
  const own = tasks.filter((t) => t.projectId === p.id);
  return own.length ? Math.round((own.filter((t) => t.status === "Done").length / own.length) * 100) : 0;
};
export const overdue = (t: { due: string; status: string }) => Boolean(t.due) && t.status !== "Done" && t.status !== "Completed" && daysUntil(t.due) < 0;
export const openTasks = (w: Workspace, memberId: string) => w.tasks.filter((t) => t.assigneeId === memberId && t.status !== "Done");
