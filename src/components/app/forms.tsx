"use client";

import { useState } from "react";
import { Button, Field, Modal } from "@/components/ui";
import { addDays, iso } from "@/lib/dates";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { clientStatuses, priorities, projectStatuses, taskStatuses, type Client, type Project, type Task, type TaskStatus, type Workspace } from "@/lib/types";
import { emailOk, uid } from "@/lib/utils";

/** Small form state: values, errors that clear as you type, and focus on the first invalid field. */
function useForm<T extends object>(initial: T, validate: (v: T) => Partial<Record<keyof T, string>>, prefix: string, done: (v: T) => void) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const set = <K extends keyof T>(k: K, v: T[K]) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (errors[k]) setErrors({ ...errors, [k]: validate(next)[k] });
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found).find((k) => found[k as keyof T]);
    if (first) document.getElementById(`${prefix}-${first}`)?.focus();
    else done(values);
  };
  const bind = (k: keyof T & string) => ({
    id: `${prefix}-${k}`,
    value: String(values[k]),
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `${prefix}-${k}-err` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(k, (typeof initial[k] === "number" ? Number(e.target.value) : e.target.value) as T[typeof k]),
    className: "field",
  });
  return { values, errors, set, submit, bind };
}

const options = (list: readonly string[]) => list.map((o) => <option key={o}>{o}</option>);

function Actions({ onClose, label }: { onClose: () => void; label: string }) {
  return (
    <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button type="submit">{label}</Button>
    </div>
  );
}

export function ProjectForm({ ws, project, onClose, onSaved }: { ws: Workspace; project?: Project; onClose: () => void; onSaved?: (p: Project) => void }) {
  const initial: Project = project ?? { id: uid("p"), name: "", clientId: "", status: "Planning", memberIds: [], start: iso(new Date()), due: iso(addDays(new Date(), 30)), budget: 0, description: "" };
  const f = useForm(
    initial,
    (v) => ({
      name: v.name.trim().length < 3 ? "Use at least 3 characters." : undefined,
      due: !v.due ? "Set a deadline." : v.start && v.due < v.start ? "The deadline can't be before the start date." : undefined,
      budget: !Number.isFinite(v.budget) || v.budget < 0 ? "Enter zero or a positive amount." : undefined,
    }),
    "pf",
    (v) => {
      const saved = { ...v, name: v.name.trim() };
      actions.saveProject(saved);
      toast(project ? "Project updated" : "Project created");
      onClose();
      onSaved?.(saved);
    },
  );
  const v = f.values;
  return (
    <Modal title={project ? "Edit project" : "New project"} onClose={onClose}>
      <form noValidate onSubmit={f.submit} className="grid gap-4 sm:grid-cols-2">
        <Field id="pf-name" label="Project name" error={f.errors.name} className="sm:col-span-2"><input {...f.bind("name")} autoFocus maxLength={80} /></Field>
        <Field id="pf-clientId" label="Client"><select {...f.bind("clientId")}><option value="">Internal</option>{ws.clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}</select></Field>
        <Field id="pf-status" label="Status"><select {...f.bind("status")}>{options(projectStatuses)}</select></Field>
        <Field id="pf-start" label="Start date"><input type="date" {...f.bind("start")} /></Field>
        <Field id="pf-due" label="Deadline" error={f.errors.due}><input type="date" {...f.bind("due")} /></Field>
        <Field id="pf-budget" label="Budget (PKR)" error={f.errors.budget} className="sm:col-span-2"><input type="number" min={0} step={1000} {...f.bind("budget")} /></Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-sm font-semibold">Team members</legend>
          <div className="grid gap-1 rounded-md border border-line p-2 sm:grid-cols-2">
            {ws.members.map((m) => (
              <label key={m.id} className="flex min-h-10 items-center gap-2.5 rounded px-2 text-sm hover:bg-paper">
                <input type="checkbox" className="size-4 accent-[#c2410c]" checked={v.memberIds.includes(m.id)} onChange={(e) => f.set("memberIds", e.target.checked ? [...v.memberIds, m.id] : v.memberIds.filter((x) => x !== m.id))} />
                {m.name}
              </label>
            ))}
          </div>
        </fieldset>
        <Field id="pf-description" label="Description" className="sm:col-span-2"><textarea rows={3} maxLength={500} {...f.bind("description")} /></Field>
        <Actions onClose={onClose} label={project ? "Save changes" : "Create project"} />
      </form>
    </Modal>
  );
}

export function TaskForm({ ws, task, projectId, status, onClose, onDelete }: { ws: Workspace; task?: Task; projectId?: string; status?: TaskStatus; onClose: () => void; onDelete?: () => void }) {
  const initial: Task = task ?? { id: uid("t"), title: "", projectId: projectId ?? ws.projects[0]?.id ?? "", assigneeId: "", status: status ?? "To do", priority: "Medium", due: iso(addDays(new Date(), 7)), notes: "", completedAt: "" };
  const f = useForm(
    initial,
    (v) => ({
      title: v.title.trim().length < 3 ? "Use at least 3 characters." : undefined,
      projectId: !v.projectId ? "Choose a project." : undefined,
      due: !v.due ? "Set a due date." : undefined,
    }),
    "tf",
    (v) => {
      actions.saveTask({ ...v, title: v.title.trim() });
      toast(task ? "Task updated" : "Task created");
      onClose();
    },
  );
  return (
    <Modal title={task ? "Edit task" : "New task"} onClose={onClose}>
      <form noValidate onSubmit={f.submit} className="grid gap-4 sm:grid-cols-2">
        <Field id="tf-title" label="Title" error={f.errors.title} className="sm:col-span-2"><input {...f.bind("title")} autoFocus maxLength={100} /></Field>
        <Field id="tf-projectId" label="Project" error={f.errors.projectId}><select {...f.bind("projectId")}><option value="">Choose a project</option>{ws.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field id="tf-assigneeId" label="Assignee"><select {...f.bind("assigneeId")}><option value="">Unassigned</option>{ws.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></Field>
        <Field id="tf-status" label="Status"><select {...f.bind("status")}>{options(taskStatuses)}</select></Field>
        <Field id="tf-priority" label="Priority"><select {...f.bind("priority")}>{options(priorities)}</select></Field>
        <Field id="tf-due" label="Due date" error={f.errors.due} className="sm:col-span-2"><input type="date" {...f.bind("due")} /></Field>
        <Field id="tf-notes" label="Notes" className="sm:col-span-2"><textarea rows={3} maxLength={600} {...f.bind("notes")} /></Field>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
          {onDelete ? <Button variant="ghost" className="text-bad" onClick={onDelete}>Delete task</Button> : <span />}
          <div className="flex gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{task ? "Save changes" : "Create task"}</Button></div>
        </div>
      </form>
    </Modal>
  );
}

export function ClientForm({ client, onClose }: { client?: Client; onClose: () => void }) {
  const initial: Client = client ?? { id: uid("c"), company: "", contact: "", email: "", phone: "", city: "", industry: "", status: "Lead", retainer: 0, since: iso(new Date()), notes: "" };
  const f = useForm(
    initial,
    (v) => ({
      company: v.company.trim().length < 2 ? "Enter the company name." : undefined,
      contact: v.contact.trim().length < 2 ? "Enter a contact person." : undefined,
      email: !emailOk(v.email) ? "Enter a valid email address." : undefined,
      phone: v.phone && !/^[+\d][\d\s-]{6,19}$/.test(v.phone.trim()) ? "Use digits, spaces and an optional +." : undefined,
      retainer: !Number.isFinite(v.retainer) || v.retainer < 0 ? "Enter zero or a positive amount." : undefined,
    }),
    "cf",
    (v) => {
      actions.saveClient({ ...v, company: v.company.trim(), contact: v.contact.trim() });
      toast(client ? "Client updated" : "Client added");
      onClose();
    },
  );
  return (
    <Modal title={client ? "Edit client" : "Add client"} onClose={onClose}>
      <form noValidate onSubmit={f.submit} className="grid gap-4 sm:grid-cols-2">
        <Field id="cf-company" label="Company" error={f.errors.company}><input {...f.bind("company")} autoFocus maxLength={60} /></Field>
        <Field id="cf-contact" label="Contact person" error={f.errors.contact}><input {...f.bind("contact")} maxLength={60} /></Field>
        <Field id="cf-email" label="Email" error={f.errors.email}><input type="email" {...f.bind("email")} /></Field>
        <Field id="cf-phone" label="Phone" error={f.errors.phone}><input type="tel" {...f.bind("phone")} /></Field>
        <Field id="cf-city" label="City"><input {...f.bind("city")} maxLength={40} /></Field>
        <Field id="cf-industry" label="Industry"><input {...f.bind("industry")} maxLength={40} /></Field>
        <Field id="cf-status" label="Status"><select {...f.bind("status")}>{options(clientStatuses)}</select></Field>
        <Field id="cf-retainer" label="Monthly value (PKR)" error={f.errors.retainer}><input type="number" min={0} step={1000} {...f.bind("retainer")} /></Field>
        <Field id="cf-notes" label="Notes" className="sm:col-span-2"><textarea rows={3} maxLength={500} {...f.bind("notes")} /></Field>
        <Actions onClose={onClose} label={client ? "Save changes" : "Add client"} />
      </form>
    </Modal>
  );
}
