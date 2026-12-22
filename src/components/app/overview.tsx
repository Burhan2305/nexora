import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Avatar, Badge, ProgressBar } from "@/components/ui";
import { ago, daysUntil, short } from "@/lib/dates";
import type { Workspace } from "@/lib/types";
import { compact, progress } from "@/lib/utils";

/** Dashboard building blocks, shared by the application and the marketing previews. */

export function stats(w: Workspace) {
  const done = w.tasks.filter((t) => t.status === "Done").length;
  return [
    { label: "Total projects", value: w.projects.length, note: `${w.projects.filter((p) => p.status === "In progress").length} in progress`, href: "/app/projects" },
    { label: "Active tasks", value: w.tasks.length - done, note: `${w.tasks.filter((t) => t.status === "In review").length} in review`, href: "/app/tasks" },
    { label: "Completed tasks", value: done, note: w.tasks.length ? `${Math.round((done / w.tasks.length) * 100)}% of all tasks` : "No tasks yet", href: "/app/tasks?status=Done" },
    { label: "Team members", value: w.members.length, note: `${w.clients.filter((c) => c.status === "Active").length} active clients`, href: "/app/team" },
  ];
}

export function Stats({ ws, linked = true }: { ws: Workspace; linked?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats(ws).map((s) => {
        const body = (
          <>
            <span className="flex items-center justify-between gap-2 text-sm text-grey">{s.label}{linked && <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />}</span>
            <span className="display num mt-1 block text-3xl">{s.value}</span>
            <span className="mt-1 block text-xs text-grey">{s.note}</span>
          </>
        );
        return (
          <li key={s.label}>
            {linked ? <Link href={s.href} className="card group block h-full p-4 transition-colors hover:border-accent">{body}</Link> : <div className="card h-full p-4">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export function ActivityList({ ws, limit = 6, now }: { ws: Workspace; limit?: number; now?: Date }) {
  if (!ws.activity.length) return <p className="text-sm text-grey">Activity appears here as your team works.</p>;
  return (
    <ul className="space-y-4">
      {ws.activity.slice(0, limit).map((a) => {
        const who = ws.members.find((m) => m.id === a.actorId)?.name ?? "Someone";
        return (
          <li key={a.id} className="flex gap-3 text-sm">
            <Avatar name={who} className="size-7" />
            <p className="min-w-0 break-words"><span className="font-semibold">{who.split(" ")[0]}</span> {a.text}<span className="block text-xs text-grey">{ago(a.at, now)}</span></p>
          </li>
        );
      })}
    </ul>
  );
}

export function Deadlines({ ws, limit = 5, now, linked = true }: { ws: Workspace; limit?: number; now?: Date; linked?: boolean }) {
  const list = ws.tasks.filter((t) => t.status !== "Done" && t.due).sort((a, b) => a.due.localeCompare(b.due)).slice(0, limit);
  if (!list.length) return <p className="text-sm text-grey">No upcoming deadlines.</p>;
  return (
    <ul className="divide-y divide-line">
      {list.map((t) => {
        const n = daysUntil(t.due, now);
        const row = (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{t.title}</span>
              <span className="block truncate text-xs text-grey">{ws.projects.find((p) => p.id === t.projectId)?.name}</span>
            </span>
            <Badge tone={n < 0 ? "Urgent" : n <= 3 ? "High" : "Low"}>{n < 0 ? `${-n}d overdue` : n === 0 ? "Today" : short(t.due)}</Badge>
          </>
        );
        return <li key={t.id}>{linked ? <Link href={`/app/tasks?task=${t.id}`} className="flex items-center gap-3 py-2.5 hover:text-accent">{row}</Link> : <div className="flex items-center gap-3 py-2.5">{row}</div>}</li>;
      })}
    </ul>
  );
}

export function ProjectProgress({ ws, limit = 5, linked = true }: { ws: Workspace; limit?: number; linked?: boolean }) {
  const list = ws.projects.filter((p) => p.status !== "Completed").slice(0, limit);
  if (!list.length) return <p className="text-sm text-grey">No open projects.</p>;
  return (
    <ul className="space-y-4">
      {list.map((p) => (
        <li key={p.id}>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            {linked ? <Link href={`/app/projects/${p.id}`} className="truncate text-sm font-semibold hover:text-accent">{p.name}</Link> : <span className="truncate text-sm font-semibold">{p.name}</span>}
            <Badge>{p.status}</Badge>
          </div>
          <ProgressBar value={progress(p, ws.tasks)} label={`${p.name} progress`} />
        </li>
      ))}
    </ul>
  );
}

export const monthRevenue = (ws: Workspace) => compact(ws.revenue.at(-1)?.revenue ?? 0);
