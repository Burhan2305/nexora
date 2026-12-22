"use client";

import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { clientOf, nameOf, PageHead, Panel, useData } from "@/components/app/common";
import { ProjectForm } from "@/components/app/forms";
import { TaskTable, useTaskEditor } from "@/components/app/tasks";
import { Avatar, Badge, Button, ButtonLink, Confirm, EmptyState, ProgressBar } from "@/components/ui";
import { long } from "@/lib/dates";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { projectStatuses, type ProjectStatus } from "@/lib/types";
import { openTasks, pkr, progress } from "@/lib/utils";

export default function ProjectDetails() {
  const ws = useData();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const editor = useTaskEditor(ws);
  const p = ws.projects.find((x) => x.id === id);

  if (!p) return <EmptyState title="Project not found" text="It may have been deleted, or it belongs to another workspace."><ButtonLink href="/app/projects">Back to projects</ButtonLink></EmptyState>;
  const tasks = ws.tasks.filter((t) => t.projectId === p.id);
  const facts: [string, React.ReactNode][] = [
    ["Client", p.clientId ? <Link key="c" href={`/app/clients?client=${p.clientId}`} className="font-semibold text-accent">{clientOf(ws, p.clientId)}</Link> : "Internal"],
    ["Start date", long(p.start)],
    ["Deadline", long(p.due)],
    ["Budget", p.budget ? `${pkr(p.budget)} (demo)` : "No budget"],
  ];

  return (
    <>
      <Link href="/app/projects" className="mb-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-grey hover:text-ink"><ArrowLeft className="size-4" aria-hidden="true" />Projects</Link>
      <PageHead title={p.name} text={p.description || "No description yet."}>
        <select aria-label="Project status" value={p.status} onChange={(e) => { actions.saveProject({ ...p, status: e.target.value as ProjectStatus }); toast(`Status: ${e.target.value}`); }} className="field !w-40">{projectStatuses.map((s) => <option key={s}>{s}</option>)}</select>
        <Button variant="secondary" onClick={() => setEditing(true)}><Pencil className="size-4" aria-hidden="true" />Edit</Button>
        <Button variant="ghost" className="text-bad" onClick={() => setRemoving(true)}><Trash2 className="size-4" aria-hidden="true" />Delete</Button>
      </PageHead>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title="Overview" className="xl:col-span-2" action={<Badge>{p.status}</Badge>}>
          <ProgressBar value={progress(p, ws.tasks)} label="Project progress" />
          <p className="mt-2 text-sm text-grey">{tasks.filter((t) => t.status === "Done").length} of {tasks.length} tasks done</p>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k}><dt className="text-xs font-semibold text-grey uppercase">{k}</dt><dd className="mt-0.5">{v}</dd></div>)}</dl>
        </Panel>
        <Panel title="Team" action={<button type="button" onClick={() => setEditing(true)} className="text-sm font-semibold text-accent">Assign</button>}>
          {p.memberIds.length === 0 ? <p className="text-sm text-grey">Nobody is assigned yet.</p> : (
            <ul className="space-y-3">{p.memberIds.map((mid) => (
              <li key={mid}><Link href={`/app/team/${mid}`} className="flex items-center gap-3 hover:text-accent"><Avatar name={nameOf(ws, mid)} /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{nameOf(ws, mid)}</span><span className="text-xs text-grey">{openTasks(ws, mid).filter((t) => t.projectId === p.id).length} open</span></Link></li>
            ))}</ul>
          )}
        </Panel>
        <Panel title="Tasks" className="xl:col-span-3" action={<Button size="sm" onClick={() => editor.create({ projectId: p.id })}><Plus className="size-4" aria-hidden="true" />Add task</Button>}>
          {tasks.length ? <TaskTable ws={ws} tasks={tasks} editor={editor} hideProject /> : <p className="text-sm text-grey">No tasks yet. Add the first one to start tracking progress.</p>}
        </Panel>
      </div>
      {editor.modals}
      {editing && <ProjectForm ws={ws} project={p} onClose={() => setEditing(false)} />}
      {removing && <Confirm title="Delete project?" text={`“${p.name}” and its ${tasks.length} tasks will be removed.`} action="Delete project" onClose={() => setRemoving(false)} onConfirm={() => { router.replace("/app/projects"); actions.deleteProject(p); toast("Project deleted"); }} />}
    </>
  );
}
