"use client";

import { useSyncExternalStore } from "react";
import { iso } from "./dates";
import { emptyWorkspace, seed } from "./seed";
import type { Client, Member, Notice, Prefs, Project, State, Task, TaskStatus, Workspace } from "./types";
import { uid } from "./utils";

/**
 * Browser persistence for the demo. Pages only call the actions below, so a real API can replace this file
 * without touching the interface.
 */
const KEY = "nexora-demo-v1";
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (parsed.version === 1 && parsed.workspaces?.length) return parsed;
    }
  } catch {
    /* unreadable storage: fall back to fresh demo data */
  }
  return seed();
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: changes live for this visit only */
  }
}

function set(next: State) {
  state = next;
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const sync = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = load();
    listener();
  };
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}

const snapshot = () => {
  if (!state) {
    state = load();
    persist();
  }
  return state;
};

/** null during server render and hydration: show a skeleton until then. */
export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => null);
export const useWorkspace = () => {
  const s = useStore();
  return s ? (s.workspaces.find((w) => w.id === s.activeId) ?? s.workspaces[0]) : null;
};

function edit(fn: (w: Workspace) => Partial<Workspace>, log?: string) {
  const s = snapshot();
  set({
    ...s,
    workspaces: s.workspaces.map((w) => {
      if (w.id !== s.activeId) return w;
      const next = { ...w, ...fn(w) };
      if (log) next.activity = [{ id: uid("a"), actorId: "m1", text: log, at: new Date().toISOString() }, ...next.activity].slice(0, 40);
      return next;
    }),
  });
}

const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]);
const stamp = (t: Task): Task => ({ ...t, completedAt: t.status === "Done" ? t.completedAt || iso(new Date()) : "" });

export const actions = {
  saveProject(p: Project) {
    const isNew = !snapshot().workspaces.some((w) => w.projects.some((x) => x.id === p.id));
    edit((w) => ({ projects: upsert(w.projects, p) }), `${isNew ? "created" : "updated"} the project ${p.name}`);
  },
  deleteProject(p: Project) {
    edit((w) => ({ projects: w.projects.filter((x) => x.id !== p.id), tasks: w.tasks.filter((t) => t.projectId !== p.id) }), `deleted the project ${p.name}`);
  },
  saveTask(t: Task) {
    const isNew = !snapshot().workspaces.some((w) => w.tasks.some((x) => x.id === t.id));
    edit((w) => ({ tasks: upsert(w.tasks, stamp(t)) }), `${isNew ? "created" : "updated"} “${t.title}”`);
  },
  moveTask(id: string, status: TaskStatus) {
    const w = snapshot().workspaces.find((x) => x.id === snapshot().activeId)!;
    const t = w.tasks.find((x) => x.id === id);
    if (!t || t.status === status) return false;
    edit((ws) => ({ tasks: ws.tasks.map((x) => (x.id === id ? stamp({ ...x, status }) : x)) }), `moved “${t.title}” to ${status}`);
    return true;
  },
  deleteTask(t: Task) {
    edit((w) => ({ tasks: w.tasks.filter((x) => x.id !== t.id) }), `deleted “${t.title}”`);
  },
  saveClient(c: Client) {
    const isNew = !snapshot().workspaces.some((w) => w.clients.some((x) => x.id === c.id));
    edit((w) => ({ clients: upsert(w.clients, c) }), `${isNew ? "added" : "updated"} the client ${c.company}`);
  },
  deleteClient(c: Client) {
    edit((w) => ({ clients: w.clients.filter((x) => x.id !== c.id), projects: w.projects.map((p) => (p.clientId === c.id ? { ...p, clientId: "" } : p)) }), `removed the client ${c.company}`);
  },
  saveMember(m: Member) {
    // A person's profile is shared by every workspace they belong to.
    const s = snapshot();
    set({ ...s, workspaces: s.workspaces.map((w) => (w.id === s.activeId ? { ...w, members: upsert(w.members, m) } : { ...w, members: w.members.map((x) => (x.id === m.id ? m : x)) })) });
  },
  readNotice(id: string | "all") {
    edit((w) => ({ notices: w.notices.map((n): Notice => (id === "all" || n.id === id ? { ...n, read: true } : n)) }));
  },
  clearRead() {
    edit((w) => ({ notices: w.notices.filter((n) => !n.read) }));
  },
  switchWorkspace(id: string) {
    set({ ...snapshot(), activeId: id });
  },
  createWorkspace(name: string) {
    const s = snapshot();
    const w = emptyWorkspace(uid("w"), name, s.workspaces[0].members[0]);
    set({ ...s, workspaces: [...s.workspaces, w], activeId: w.id });
  },
  renameWorkspace(name: string) {
    edit(() => ({ name }));
  },
  setPrefs(p: Partial<Prefs>) {
    const s = snapshot();
    set({ ...s, prefs: { ...s.prefs, ...p } });
  },
  reset() {
    set(seed());
  },
};
