"use client";

import { BarChart3, Building2, Check, FolderKanban, LayoutDashboard, ListChecks, Users } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { ActivityList, Deadlines, ProjectProgress, Stats } from "@/components/app/overview";
import { TaskCardBody } from "@/components/app/tasks";
import { Workload } from "@/components/app/team";
import { Avatar, AvatarStack, Badge, ProgressBar } from "@/components/ui";
import { ProductivityChart, RevenueChart, TaskChart } from "@/components/ui/charts";
import { Mark } from "@/components/ui/Logo";
import { seed } from "@/lib/seed";
import { taskStatuses, type TaskStatus } from "@/lib/types";
import { cn, openTasks, pkr, progress } from "@/lib/utils";

/** Marketing previews are the real product components fed with the demo seed at a fixed date. */
const NOW = new Date(2026, 11, 1, 12);
const ws = seed(NOW).workspaces[0];
const name = (id: string) => ws.members.find((m) => m.id === id)?.name ?? "Unassigned";

const tabs = [["overview", "Overview", LayoutDashboard], ["board", "Tasks", ListChecks], ["reports", "Analytics", BarChart3]] as const;

export function HeroApp() {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("overview");
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-paper text-left text-ink shadow-[0_60px_120px_-40px_rgb(224_98_44/0.42)]">
        <div className="flex items-center gap-3 border-b border-line bg-white px-3 py-2">
          <Mark className="size-6" /><span className="truncate text-sm font-semibold">{ws.name}</span>
          <div role="tablist" aria-label="Preview the product" className="ml-auto flex gap-1">
            {tabs.map(([id, label, Icon]) => (
              <button key={id} role="tab" type="button" aria-selected={tab === id} aria-controls="hero-panel" onClick={() => setTab(id)} className={cn("flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold sm:text-sm", tab === id ? "bg-night text-white" : "text-grey hover:bg-ink/6")}>
                <Icon className="size-4 max-sm:hidden" aria-hidden="true" />{label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex">
          <div aria-hidden="true" className="dark hidden w-44 shrink-0 space-y-1 bg-night p-3 text-sm text-fog lg:block">
            {([[LayoutDashboard, "Dashboard"], [FolderKanban, "Projects"], [ListChecks, "Tasks"], [Building2, "Clients"], [Users, "Team"], [BarChart3, "Analytics"]] as const).map(([Icon, l]) => (
              <p key={l} className={cn("flex items-center gap-2 rounded px-2 py-1.5", ((tab === "overview" && l === "Dashboard") || (tab === "board" && l === "Tasks") || (tab === "reports" && l === "Analytics")) && "bg-white/10 text-white")}><Icon className="size-4" />{l}</p>
            ))}
          </div>
          <div id="hero-panel" role="tabpanel" className="h-[30rem] min-w-0 flex-1 overflow-hidden p-3 sm:p-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                {tab === "overview" && (
                  <div className="space-y-3">
                    <Stats ws={ws} linked={false} />
                    <div className="grid gap-3 md:grid-cols-5">
                      <div className="card p-3 md:col-span-3"><p className="mb-2 text-sm font-semibold">Revenue overview</p><RevenueChart data={ws.revenue} height={210} /></div>
                      <div className="card p-3 md:col-span-2"><p className="text-sm font-semibold">Upcoming deadlines</p><Deadlines ws={ws} limit={4} now={NOW} linked={false} /></div>
                    </div>
                  </div>
                )}
                {tab === "board" && <MiniBoard />}
                {tab === "reports" && (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="card p-3"><p className="mb-2 text-sm font-semibold">Task performance</p><TaskChart data={ws.weeks} height={360} /></div>
                    <div className="card p-3"><p className="mb-2 text-sm font-semibold">Team productivity</p><ProductivityChart data={ws.members.map((m) => ({ name: m.name.split(" ")[0], done: ws.tasks.filter((t) => t.assigneeId === m.id && t.status === "Done").length, open: openTasks(ws, m.id).length }))} height={360} /></div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

/** A working miniature board: press a card to advance it to the next column. */
export function MiniBoard() {
  const [moved, setMoved] = useState<Record<string, TaskStatus>>({});
  const tasks = ws.tasks.filter((t) => ["t3", "t4", "t7", "t8", "t9", "t13", "t14", "t6"].includes(t.id)).map((t) => ({ ...t, status: moved[t.id] ?? t.status }));
  return (
    <div>
      <p className="mb-2 text-xs text-grey">Try it: press a task to move it forward.</p>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {taskStatuses.map((s) => (
          <div key={s} className="rounded-lg border border-line bg-ink/[0.035] p-2">
            <p className="mb-2 flex justify-between text-xs font-semibold">{s}<span className="num text-grey">{tasks.filter((t) => t.status === s).length}</span></p>
            <ul className="space-y-2">
              {tasks.filter((t) => t.status === s).map((t) => (
                <motion.li key={t.id} layoutId={`mini-${t.id}`}>
                  <button type="button" aria-label={`${t.title}: move to next status`} onClick={() => setMoved((m) => ({ ...m, [t.id]: taskStatuses[(taskStatuses.indexOf(t.status) + 1) % 4] }))} className="card block w-full p-2 text-left text-ink hover:border-accent"><TaskCardBody ws={ws} task={t} /></button>
                </motion.li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectsPreview() {
  const [open, setOpen] = useState("p1");
  return (
    <div className="card overflow-hidden text-ink shadow-xl">
      {ws.projects.slice(0, 4).map((p) => (
        <div key={p.id} className="border-b border-line last:border-0">
          <button type="button" aria-expanded={open === p.id} onClick={() => setOpen(p.id)} className={cn("flex w-full flex-wrap items-center gap-3 p-4 text-left", open === p.id && "bg-wash/60")}>
            <span className="min-w-40 flex-1"><span className="block font-semibold">{p.name}</span><span className="block text-xs text-grey">{ws.clients.find((c) => c.id === p.clientId)?.company}</span></span>
            <Badge>{p.status}</Badge><AvatarStack names={p.memberIds.map(name)} />
          </button>
          {open === p.id && (
            <div className="space-y-3 px-4 pb-4">
              <ProgressBar value={progress(p, ws.tasks)} label={`${p.name} progress`} />
              <p className="text-sm text-grey">{p.description}</p>
              <p className="num text-sm"><span className="text-grey">Budget</span> {pkr(p.budget)} (demo)</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function ClientsPreview() {
  const [id, setId] = useState("c1");
  const c = ws.clients.find((x) => x.id === id)!;
  return (
    <div className="card grid overflow-hidden text-ink shadow-xl sm:grid-cols-[1fr_1.1fr]">
      <ul className="border-line max-sm:border-b sm:border-r">
        {ws.clients.slice(0, 5).map((x) => <li key={x.id}><button type="button" aria-pressed={id === x.id} onClick={() => setId(x.id)} className={cn("flex min-h-13 w-full items-center gap-3 px-3 text-left text-sm", id === x.id ? "bg-wash font-semibold" : "hover:bg-paper")}><Avatar name={x.company} className="size-7 rounded-md" />{x.company}</button></li>)}
      </ul>
      <div className="p-5">
        <Badge>{c.status}</Badge>
        <p className="display mt-3 text-2xl">{c.company}</p>
        <p className="text-sm text-grey">{c.industry} · {c.city}</p>
        <p className="mt-4 text-sm font-semibold">{c.contact}</p>
        <p className="text-sm break-all text-grey">{c.email}</p>
        <p className="mt-4 text-xs font-semibold text-grey uppercase">Related projects</p>
        <ul className="mt-1 space-y-1 text-sm">{ws.projects.filter((p) => p.clientId === c.id).map((p) => <li key={p.id} className="flex items-center gap-2"><Check className="size-4 text-accent" aria-hidden="true" />{p.name}</li>)}{!ws.projects.some((p) => p.clientId === c.id) && <li className="text-grey">None yet</li>}</ul>
      </div>
    </div>
  );
}

export function TeamPreview() {
  return (
    <div className="grid gap-4 text-ink lg:grid-cols-2">
      <ul data-drift className="card divide-y divide-line self-start p-1 shadow-xl">
        {ws.members.slice(1, 6).map((m) => <li key={m.id} className="flex items-center gap-3 p-3"><Avatar name={m.name} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{m.name}</p><Workload open={openTasks(ws, m.id).length} capacity={m.capacity} /></div></li>)}
      </ul>
      <div className="card self-start p-5 shadow-xl"><p className="display mb-4 text-lg">Recent activity</p><ActivityList ws={ws} limit={5} now={NOW} /></div>
    </div>
  );
}

export function AnalyticsPreview() {
  return (
    <div className="grid gap-4 text-ink lg:grid-cols-[1.6fr_1fr]">
      <div className="card min-w-0 p-5 shadow-xl"><p className="display text-lg">Revenue trends</p><p className="mb-3 text-xs text-grey">Demo data, not real results</p><RevenueChart data={ws.revenue} height={280} /></div>
      <div className="card min-w-0 p-5 shadow-xl"><p className="display mb-4 text-lg">Project progress</p><ProjectProgress ws={ws} limit={5} linked={false} /></div>
    </div>
  );
}
