"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { PageHead, Panel, useData } from "@/components/app/common";
import { Button, ButtonLink, EmptyState, Segmented } from "@/components/ui";
import { GrowthChart, ProductivityChart, RevenueChart, StatusDonut, TaskChart, statusColors } from "@/components/ui/charts";
import { addMonths, parse } from "@/lib/dates";
import { toast } from "@/lib/toast";
import { projectStatuses, type Workspace } from "@/lib/types";
import { compact, overdue } from "@/lib/utils";

/** Client totals at the end of each month in range, derived from the directory itself. */
function growth(ws: Workspace, months: number) {
  return Array.from({ length: months }, (_, i) => {
    const m = addMonths(new Date(), i - months + 1);
    const next = addMonths(m, 1);
    return { month: m.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), clients: ws.clients.filter((c) => parse(c.since) < next).length };
  });
}

export default function Analytics() {
  const ws = useData();
  const [range, setRange] = useState<"6" | "12">("12");
  const months = Number(range);
  const revenue = ws.revenue.slice(-months);
  const total = revenue.reduce((a, r) => a + r.revenue, 0);
  const expenses = revenue.reduce((a, r) => a + r.expenses, 0);
  const done = ws.tasks.filter((t) => t.status === "Done").length;
  const completion = ws.tasks.length ? Math.round((done / ws.tasks.length) * 100) : 0;
  const donut = projectStatuses.map((s) => ({ name: s, value: ws.projects.filter((p) => p.status === s).length }));
  const people = ws.members.map((m) => ({ name: m.name.split(" ")[0], done: ws.tasks.filter((t) => t.assigneeId === m.id && t.status === "Done").length, open: ws.tasks.filter((t) => t.assigneeId === m.id && t.status !== "Done").length }));

  function exportCsv() {
    const rows = [["Month", "Revenue (PKR, demo)", "Expenses (PKR, demo)"], ...revenue.map((r) => [r.month, r.revenue, r.expenses])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "nexora-demo-revenue.csv" });
    a.click();
    URL.revokeObjectURL(url);
    toast("CSV of demo revenue exported");
  }

  if (!ws.projects.length && !ws.clients.length) {
    return (<><PageHead title="Analytics" text="Performance across this workspace." /><EmptyState title="Nothing to measure yet" text="Add projects, tasks or clients and charts will appear."><ButtonLink href="/app/projects">Add a project</ButtonLink></EmptyState></>);
  }
  const kpis = [
    [`PKR ${compact(total)}`, `Revenue, last ${months} months`],
    [total ? `${Math.round(((total - expenses) / total) * 100)}%` : "0%", "Margin over the period"],
    [`${completion}%`, "Task completion"],
    [`${ws.tasks.filter(overdue).length}`, "Overdue tasks"],
  ];
  return (
    <>
      <PageHead title="Analytics" text="Demo data for illustration. None of these figures are real business results.">
        <Segmented label="Range" value={range} onChange={setRange} options={[["6", "6 months"], ["12", "12 months"]]} />
        <Button variant="secondary" onClick={exportCsv}><Download className="size-4" aria-hidden="true" />Export CSV</Button>
      </PageHead>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">{kpis.map(([v, l]) => <li key={l} className="card p-4"><span className="display num block text-2xl sm:text-3xl">{v}</span><span className="text-sm text-grey">{l}</span></li>)}</ul>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Revenue trends" className="xl:col-span-2"><RevenueChart data={revenue} height={280} /></Panel>
        <Panel title="Project completion">
          <StatusDonut data={donut} />
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">{donut.map((d, i) => <li key={d.name} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: statusColors[i] }} />{d.name}<span className="num ml-auto font-semibold">{d.value}</span></li>)}</ul>
        </Panel>
        <Panel title="Task performance" className="xl:col-span-2">{ws.weeks.length ? <TaskChart data={ws.weeks} /> : <p className="py-10 text-center text-sm text-grey">Weekly history builds up as the workspace is used.</p>}</Panel>
        <Panel title="Client growth"><GrowthChart data={growth(ws, months)} height={260} /></Panel>
        <Panel title="Team productivity" className="xl:col-span-3"><ProductivityChart data={people} height={Math.max(200, people.length * 44 + 60)} /></Panel>
      </div>
    </>
  );
}
