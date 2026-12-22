"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHead, Panel, useData } from "@/components/app/common";
import { TaskTable, useTaskEditor } from "@/components/app/tasks";
import { Workload } from "@/components/app/team";
import { Avatar, Badge, ButtonLink, EmptyState } from "@/components/ui";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { roles, type Role } from "@/lib/types";
import { openTasks } from "@/lib/utils";

export default function MemberProfile() {
  const ws = useData();
  const { id } = useParams<{ id: string }>();
  const editor = useTaskEditor(ws);
  const m = ws.members.find((x) => x.id === id);
  if (!m) return <EmptyState title="Member not found" text="This person isn't part of the current workspace."><ButtonLink href="/app/team">Back to team</ButtonLink></EmptyState>;
  const tasks = ws.tasks.filter((t) => t.assigneeId === m.id).sort((a, b) => Number(a.status === "Done") - Number(b.status === "Done") || a.due.localeCompare(b.due));
  const projects = ws.projects.filter((p) => p.memberIds.includes(m.id));
  return (
    <>
      <Link href="/app/team" className="mb-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-grey hover:text-ink"><ArrowLeft className="size-4" aria-hidden="true" />Team</Link>
      <PageHead title={m.name} text={`${m.title} · ${m.city} · ${m.email}`}>
        {m.role === "Owner" ? <Badge tone="Planning">Owner</Badge> : (
          <label className="flex items-center gap-2 text-sm font-semibold">Role<select value={m.role} onChange={(e) => { actions.saveMember({ ...m, role: e.target.value as Role }); toast("Role updated"); }} className="field !w-36">{roles.filter((r) => r !== "Owner").map((r) => <option key={r}>{r}</option>)}</select></label>
        )}
      </PageHead>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title="Workload">
          <div className="mb-4 flex items-center gap-3"><Avatar name={m.name} className="size-14 text-base" /><p className="text-sm text-grey">{tasks.filter((t) => t.status === "Done").length} tasks completed</p></div>
          <Workload open={openTasks(ws, m.id).length} capacity={m.capacity} />
        </Panel>
        <Panel title="Projects" className="xl:col-span-2">
          {projects.length ? <ul className="divide-y divide-line">{projects.map((p) => <li key={p.id}><Link href={`/app/projects/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-accent"><span className="truncate font-semibold">{p.name}</span><Badge>{p.status}</Badge></Link></li>)}</ul> : <p className="text-sm text-grey">Not assigned to a project.</p>}
        </Panel>
        <Panel title="Assigned tasks" className="xl:col-span-3">{tasks.length ? <TaskTable ws={ws} tasks={tasks} editor={editor} /> : <p className="text-sm text-grey">No tasks assigned.</p>}</Panel>
      </div>
      {editor.modals}
    </>
  );
}
