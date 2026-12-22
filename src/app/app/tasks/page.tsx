"use client";

import { Plus, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageHead, useData } from "@/components/app/common";
import { Board, TaskTable, useTaskEditor } from "@/components/app/tasks";
import { Button, ButtonLink, EmptyState, Segmented } from "@/components/ui";
import { actions, useStore } from "@/lib/store";
import { priorities, taskStatuses } from "@/lib/types";
import { overdue } from "@/lib/utils";

function Tasks() {
  const ws = useData();
  const view = useStore()!.prefs.taskView;
  const params = useSearchParams();
  const linked = params.get("task");
  const [q, setQ] = useState("");
  const [f, setF] = useState({ project: "", assignee: "", priority: "", status: params.get("status") ?? "", late: false });
  const [sort, setSort] = useState("due");
  const editor = useTaskEditor(ws, linked);
  // Following a task link while already on this page opens that task.
  const [seen, setSeen] = useState(linked);
  if (linked !== seen) {
    setSeen(linked);
    if (linked) editor.edit(linked);
  }

  const list = ws.tasks
    .filter((t) => t.title.toLowerCase().includes(q.trim().toLowerCase()) && (!f.project || t.projectId === f.project) && (!f.assignee || (f.assignee === "none" ? !t.assigneeId : t.assigneeId === f.assignee)) && (!f.priority || t.priority === f.priority) && (!f.status || t.status === f.status) && (!f.late || overdue(t)))
    .sort((a, b) => (sort === "due" ? a.due.localeCompare(b.due) : sort === "priority" ? priorities.indexOf(b.priority) - priorities.indexOf(a.priority) : a.title.localeCompare(b.title)));
  const filtered = q || f.project || f.assignee || f.priority || f.status || f.late;
  const clear = () => { setQ(""); setF({ project: "", assignee: "", priority: "", status: "", late: false }); };
  const select = (label: string, key: "project" | "assignee" | "priority" | "status", all: string, opts: (readonly [string, string])[]) => (
    <select aria-label={label} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} className="field"><option value="">{all}</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  );

  return (
    <>
      <PageHead title="Tasks" text={`${list.length} of ${ws.tasks.length} shown`}>
        <Segmented label="View" value={view} onChange={(v) => actions.setPrefs({ taskView: v })} options={[["list", "List"], ["board", "Board"]]} />
        <Button onClick={() => editor.create()} disabled={!ws.projects.length}><Plus className="size-4" aria-hidden="true" />New task</Button>
      </PageHead>
      <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-6">
        <div className="relative col-span-2"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey" aria-hidden="true" /><input type="search" aria-label="Search tasks" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-9" /></div>
        {select("Filter by project", "project", "All projects", ws.projects.map((p) => [p.id, p.name] as const))}
        {select("Filter by assignee", "assignee", "Anyone", [...ws.members.map((m) => [m.id, m.name] as const), ["none", "Unassigned"] as const])}
        {select("Filter by priority", "priority", "Any priority", priorities.map((p) => [p, p] as const))}
        {select("Filter by status", "status", "Any status", taskStatuses.map((s) => [s, s] as const))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <label className="flex min-h-10 items-center gap-2"><input type="checkbox" checked={f.late} onChange={(e) => setF({ ...f, late: e.target.checked })} className="size-4 accent-[#c2410c]" />Overdue only</label>
        <label className="flex items-center gap-2">Sort<select value={sort} onChange={(e) => setSort(e.target.value)} className="field !min-h-9 !w-auto !py-1"><option value="due">Due date</option><option value="priority">Priority</option><option value="title">Title</option></select></label>
        {filtered ? <button type="button" onClick={clear} className="font-semibold text-accent">Clear filters</button> : null}
      </div>

      {!ws.projects.length ? (
        <EmptyState title="Create a project first" text="Every task belongs to a project."><ButtonLink href="/app/projects">Go to projects</ButtonLink></EmptyState>
      ) : list.length === 0 && (filtered || view === "list") ? (
        <EmptyState title={filtered ? "No tasks match" : "No tasks yet"} text={filtered ? "Adjust or clear the filters." : "Create a task to get moving."}>{filtered ? <Button variant="secondary" onClick={clear}>Clear filters</Button> : <Button onClick={() => editor.create()}>New task</Button>}</EmptyState>
      ) : view === "board" ? (
        <Board ws={ws} tasks={list} editor={editor} />
      ) : (
        <div className="card"><TaskTable ws={ws} tasks={list} editor={editor} /></div>
      )}
      {editor.modals}
    </>
  );
}

export default function TasksPage() {
  return <Suspense fallback={<p role="status" className="text-grey">Loading tasks…</p>}><Tasks /></Suspense>;
}
