"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHead, Panel, useData } from "@/components/app/common";
import { ProjectForm, TaskForm } from "@/components/app/forms";
import { ActivityList, Deadlines, ProjectProgress, Stats, monthRevenue } from "@/components/app/overview";
import { Button, EmptyState } from "@/components/ui";
import { RevenueChart } from "@/components/ui/charts";
import { useSession } from "@/lib/auth";

export default function Dashboard() {
  const ws = useData();
  const session = useSession();
  const [form, setForm] = useState<"project" | "task" | null>(null);
  const more = (href: string, label: string) => <Link href={href} className="text-sm font-semibold text-accent">{label}</Link>;
  return (
    <>
      <PageHead title="Dashboard" text={`Welcome back, ${session?.name.split(" ")[0]}. Here is ${ws.name} today. All figures are demo data.`}>
        <Button variant="secondary" onClick={() => setForm("task")} disabled={!ws.projects.length}><Plus className="size-4" aria-hidden="true" />Task</Button>
        <Button onClick={() => setForm("project")}><Plus className="size-4" aria-hidden="true" />Project</Button>
      </PageHead>
      <Stats ws={ws} />
      {!ws.projects.length ? (
        <div className="mt-4"><EmptyState title="This workspace is empty" text="Create your first project to see progress, deadlines and activity here."><Button onClick={() => setForm("project")}>Create a project</Button></EmptyState></div>
      ) : (
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          <Panel title="Revenue overview" className="xl:col-span-2" action={more("/app/analytics", "Analytics")}>
            <p className="mb-3 text-sm text-grey"><span className="display num mr-2 text-2xl text-ink">PKR {monthRevenue(ws)}</span>this month (demo)</p>
            <RevenueChart data={ws.revenue} />
          </Panel>
          <Panel title="Upcoming deadlines" action={more("/app/tasks", "All tasks")}><Deadlines ws={ws} /></Panel>
          <Panel title="Project progress" className="xl:col-span-2" action={more("/app/projects", "All projects")}><ProjectProgress ws={ws} /></Panel>
          <Panel title="Recent activity"><ActivityList ws={ws} /></Panel>
        </div>
      )}
      {form === "project" && <ProjectForm ws={ws} onClose={() => setForm(null)} />}
      {form === "task" && <TaskForm ws={ws} onClose={() => setForm(null)} />}
    </>
  );
}
