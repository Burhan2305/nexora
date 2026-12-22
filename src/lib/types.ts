export const roles = ["Owner", "Admin", "Manager", "Member"] as const;
export const projectStatuses = ["Planning", "In progress", "On hold", "Completed"] as const;
export const taskStatuses = ["To do", "In progress", "In review", "Done"] as const;
export const priorities = ["Low", "Medium", "High", "Urgent"] as const;
export const clientStatuses = ["Active", "Lead", "Paused"] as const;

export type Role = (typeof roles)[number];
export type ProjectStatus = (typeof projectStatuses)[number];
export type TaskStatus = (typeof taskStatuses)[number];
export type Priority = (typeof priorities)[number];
export type ClientStatus = (typeof clientStatuses)[number];

export type Member = { id: string; name: string; role: Role; title: string; email: string; city: string; capacity: number };
export type Client = { id: string; company: string; contact: string; email: string; phone: string; city: string; industry: string; status: ClientStatus; retainer: number; since: string; notes: string };
export type Project = { id: string; name: string; clientId: string; status: ProjectStatus; memberIds: string[]; start: string; due: string; budget: number; description: string };
export type Task = { id: string; title: string; projectId: string; assigneeId: string; status: TaskStatus; priority: Priority; due: string; notes: string; completedAt: string };
export type Activity = { id: string; actorId: string; text: string; at: string };
export type Notice = { id: string; title: string; body: string; at: string; read: boolean; href: string };
export type Month = { month: string; revenue: number; expenses: number };
export type Week = { week: string; created: number; completed: number };

export type Workspace = {
  id: string;
  name: string;
  members: Member[];
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  activity: Activity[];
  notices: Notice[];
  revenue: Month[];
  weeks: Week[];
};

export type Prefs = { taskView: "list" | "board"; compact: boolean; weeklyDigest: boolean; deadlineAlerts: boolean; plan: "Starter" | "Professional" | "Business" };

export type State = { version: 1; activeId: string; workspaces: Workspace[]; prefs: Prefs };
