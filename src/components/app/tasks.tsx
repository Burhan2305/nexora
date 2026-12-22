"use client";

import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCorners, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { nameOf, projectOf } from "@/components/app/common";
import { TaskForm } from "@/components/app/forms";
import { Avatar, Badge, Confirm } from "@/components/ui";
import { short } from "@/lib/dates";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { taskStatuses, type Task, type TaskStatus, type Workspace } from "@/lib/types";
import { cn, overdue } from "@/lib/utils";

/** One place for creating, editing and deleting tasks, shared by the board, the list and project pages. */
export function useTaskEditor(ws: Workspace, initialId?: string | null) {
  const [editing, setEditing] = useState<{ id?: string; projectId?: string; status?: TaskStatus } | null>(initialId ? { id: initialId } : null);
  const [removing, setRemoving] = useState<Task | null>(null);
  const task = editing?.id ? ws.tasks.find((t) => t.id === editing.id) : undefined;
  const modals = (
    <>
      {editing && (!editing.id || task) && <TaskForm ws={ws} task={task} projectId={editing.projectId} status={editing.status} onClose={() => setEditing(null)} onDelete={task ? () => { setEditing(null); setRemoving(task); } : undefined} />}
      {removing && <Confirm title="Delete task?" text={`“${removing.title}” will be removed from this demo workspace.`} action="Delete task" onClose={() => setRemoving(null)} onConfirm={() => { actions.deleteTask(removing); toast("Task deleted"); }} />}
    </>
  );
  return { modals, create: (d: { projectId?: string; status?: TaskStatus } = {}) => setEditing(d), edit: (id: string) => setEditing({ id }), remove: setRemoving };
}
type Editor = ReturnType<typeof useTaskEditor>;

function move(id: string, status: TaskStatus) {
  if (actions.moveTask(id, status)) toast(`Moved to ${status}`);
}

function StatusSelect({ task }: { task: Task }) {
  return (
    <select aria-label={`Status of ${task.title}`} value={task.status} onChange={(e) => move(task.id, e.target.value as TaskStatus)} className="field !min-h-9 !w-32 !py-1 !text-sm">
      {taskStatuses.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

export function TaskTable({ ws, tasks, editor, hideProject }: { ws: Workspace; tasks: Task[]; editor: Editor; hideProject?: boolean }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[46rem] text-left text-sm">
        <thead className="border-b border-line text-xs text-grey uppercase">
          <tr>{["Task", "Status", "Priority", "Assignee", "Due", "Actions"].map((h) => <th key={h} scope="col" className="px-3 py-2.5 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {tasks.map((t) => (
            <tr key={t.id}>
              <td className="max-w-72 px-3 py-2.5"><button type="button" onClick={() => editor.edit(t.id)} className={cn("block max-w-full truncate text-left font-semibold hover:text-accent", t.status === "Done" && "text-grey line-through")}>{t.title}</button>{!hideProject && <span className="block truncate text-grey">{projectOf(ws, t.projectId)}</span>}</td>
              <td className="px-3 py-2.5"><StatusSelect task={t} /></td>
              <td className="px-3 py-2.5"><Badge>{t.priority}</Badge></td>
              <td className="px-3 py-2.5 whitespace-nowrap">{nameOf(ws, t.assigneeId)}</td>
              <td className={cn("num px-3 py-2.5 whitespace-nowrap", overdue(t) && "font-semibold text-bad")}>{short(t.due)}{overdue(t) && <span className="sr-only"> overdue</span>}</td>
              <td className="px-3 py-2.5">
                <div className="flex gap-1">
                  <button type="button" aria-label={`Edit ${t.title}`} onClick={() => editor.edit(t.id)} className="grid size-9 place-items-center rounded-md hover:bg-ink/6"><Pencil className="size-4" aria-hidden="true" /></button>
                  <button type="button" aria-label={`Delete ${t.title}`} onClick={() => editor.remove(t)} className="grid size-9 place-items-center rounded-md text-bad hover:bg-bad/8"><Trash2 className="size-4" aria-hidden="true" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TaskCardBody({ ws, task }: { ws: Workspace; task: Task }) {
  return (
    <>
      <span className="block text-sm font-semibold break-words">{task.title}</span>
      <span className="mt-0.5 block truncate text-xs text-grey">{projectOf(ws, task.projectId)}</span>
      <span className="mt-3 flex items-center gap-2">
        <Badge>{task.priority}</Badge>
        <span className={cn("num text-xs text-grey", overdue(task) && "font-semibold text-bad")}>{short(task.due)}</span>
        <Avatar name={nameOf(ws, task.assigneeId)} className="ml-auto size-6 text-[0.5625rem]" />
      </span>
    </>
  );
}

function Card({ ws, task, editor }: { ws: Workspace; task: Task; editor: Editor }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: task.id });
  return (
    <motion.li layout="position" layoutId={task.id} ref={setNodeRef} className={cn("card p-3 shadow-sm", isDragging && "opacity-40")}>
      <div {...listeners} className="flex cursor-grab items-start gap-1">
        <button type="button" onClick={() => editor.edit(task.id)} className="min-w-0 flex-1 text-left"><TaskCardBody ws={ws} task={task} /></button>
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Drag ${task.title}`} className="-mt-1 -mr-1 grid size-8 shrink-0 touch-none place-items-center text-fog"><GripVertical className="size-4" aria-hidden="true" /></button>
      </div>
      <div className="mt-2 border-t border-line pt-2"><StatusSelect task={task} /></div>
    </motion.li>
  );
}

function Column({ ws, status, tasks, editor }: { ws: Workspace; status: TaskStatus; tasks: Task[]; editor: Editor }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} aria-label={status} className={cn("flex min-h-72 w-[17.5rem] shrink-0 snap-start flex-col rounded-lg border border-line bg-ink/[0.035] p-2 transition-colors xl:w-auto xl:min-w-0", isOver && "border-accent bg-wash")}>
      <div className="flex items-center justify-between px-1 pb-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">{status}<span className="num rounded bg-white px-1.5 text-xs text-grey">{tasks.length}</span></h2>
        <button type="button" aria-label={`Add task to ${status}`} onClick={() => editor.create({ status })} className="grid size-8 place-items-center rounded-md hover:bg-white"><Plus className="size-4" aria-hidden="true" /></button>
      </div>
      <ul className="flex flex-col gap-2">{tasks.map((t) => <Card key={t.id} ws={ws} task={t} editor={editor} />)}</ul>
      {tasks.length === 0 && <p className="m-1 rounded-md border border-dashed border-[#d8cfdc] p-4 text-center text-xs text-grey">Drop a task here</p>}
    </section>
  );
}

export function Board({ ws, tasks, editor }: { ws: Workspace; tasks: Task[]; editor: Editor }) {
  const [dragging, setDragging] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );
  const active = ws.tasks.find((t) => t.id === dragging);
  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setDragging(String(e.active.id))}
      onDragCancel={() => setDragging(null)}
      onDragEnd={(e) => {
        setDragging(null);
        if (e.over) move(String(e.active.id), e.over.id as TaskStatus);
      }}
    >
      <div className="flex snap-x gap-3 overflow-x-auto pb-3 xl:grid xl:grid-cols-4">
        {taskStatuses.map((s) => <Column key={s} ws={ws} status={s} editor={editor} tasks={tasks.filter((t) => t.status === s)} />)}
      </div>
      <DragOverlay>{active && <div className="card rotate-2 p-3 shadow-xl"><TaskCardBody ws={ws} task={active} /></div>}</DragOverlay>
    </DndContext>
  );
}
