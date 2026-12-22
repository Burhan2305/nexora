"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { clientOf, nameOf, PageHead, useData } from "@/components/app/common";
import { ProjectForm } from "@/components/app/forms";
import { AvatarStack, Button, Confirm, EmptyState, ProgressBar } from "@/components/ui";
import { daysUntil, short } from "@/lib/dates";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { projectStatuses, type Project, type ProjectStatus } from "@/lib/types";
import { cn, overdue, progress } from "@/lib/utils";

export default function Projects() {
  const ws = useData();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("due");
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [removing, setRemoving] = useState<Project | null>(null);

  const list = ws.projects
    .filter((p) => (p.name + clientOf(ws, p.clientId)).toLowerCase().includes(q.trim().toLowerCase()) && (!status || p.status === status))
    .sort((a, b) => (sort === "due" ? a.due.localeCompare(b.due) : sort === "name" ? a.name.localeCompare(b.name) : progress(b, ws.tasks) - progress(a, ws.tasks)));

  return (
    <>
      <PageHead title="Projects" text={`${ws.projects.length} in this workspace`}>
        <Button onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden="true" />New project</Button>
      </PageHead>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey" aria-hidden="true" /><input type="search" aria-label="Search projects" placeholder="Search by project or client" value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-9" /></div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="field sm:!w-48"><option value="">All statuses</option>{projectStatuses.map((s) => <option key={s}>{s}</option>)}</select>
        <select aria-label="Sort projects" value={sort} onChange={(e) => setSort(e.target.value)} className="field sm:!w-48"><option value="due">Sort: deadline</option><option value="name">Sort: name</option><option value="progress">Sort: progress</option></select>
      </div>

      {list.length === 0 ? (
        ws.projects.length === 0 ? (
          <EmptyState title="No projects yet" text="Projects group tasks, people and deadlines."><Button onClick={() => setEditing("new")}>Create your first project</Button></EmptyState>
        ) : (
          <EmptyState title="No projects match" text="Try a different search or status."><Button variant="secondary" onClick={() => { setQ(""); setStatus(""); }}>Clear filters</Button></EmptyState>
        )
      ) : (
        <div className="card relative overflow-x-auto">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-grey uppercase">
              <tr>{["Project", "Status", "Progress", "Team", "Deadline", "Actions"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((p) => (
                <tr key={p.id} className="hover:bg-paper/70">
                  <td className="max-w-72 px-4 py-3"><Link href={`/app/projects/${p.id}`} className="block truncate font-semibold hover:text-accent">{p.name}</Link><span className="block truncate text-grey">{clientOf(ws, p.clientId)}</span></td>
                  <td className="px-4 py-3">
                    <select aria-label={`Status of ${p.name}`} value={p.status} onChange={(e) => { actions.saveProject({ ...p, status: e.target.value as ProjectStatus }); toast(`${p.name}: ${e.target.value}`); }} className="field !min-h-9 !w-36 !py-1 !text-sm">
                      {projectStatuses.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="w-52 px-4 py-3"><ProgressBar value={progress(p, ws.tasks)} label={`${p.name} progress`} /></td>
                  <td className="px-4 py-3"><AvatarStack names={p.memberIds.map((id) => nameOf(ws, id))} /></td>
                  <td className={cn("num px-4 py-3 whitespace-nowrap", overdue(p) && "font-semibold text-bad")}>{short(p.due)}<span className="block text-xs font-normal text-grey">{p.status === "Completed" ? "Done" : daysUntil(p.due) < 0 ? `${-daysUntil(p.due)} days late` : `${daysUntil(p.due)} days left`}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button type="button" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)} className="grid size-10 place-items-center rounded-md hover:bg-ink/6"><Pencil className="size-4" aria-hidden="true" /></button>
                      <button type="button" aria-label={`Delete ${p.name}`} onClick={() => setRemoving(p)} className="grid size-10 place-items-center rounded-md text-bad hover:bg-bad/8"><Trash2 className="size-4" aria-hidden="true" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <ProjectForm ws={ws} project={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      {removing && <Confirm title="Delete project?" text={`“${removing.name}” and its ${ws.tasks.filter((t) => t.projectId === removing.id).length} tasks will be removed from this demo workspace.`} action="Delete project" onClose={() => setRemoving(null)} onConfirm={() => { actions.deleteProject(removing); toast("Project deleted"); }} />}
    </>
  );
}
