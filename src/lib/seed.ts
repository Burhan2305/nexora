import type { Client, Member, Project, Task, Workspace, State, Priority, ProjectStatus, TaskStatus } from "./types";
import { addDays, addMonths, iso } from "./dates";

/**
 * Fictional demo data. Dates are generated relative to `base`, so deadlines stay meaningful on first launch
 * and marketing previews (which pass a fixed date) render identically on server and client.
 */

const m = (id: string, name: string, role: Member["role"], title: string, city: string, capacity = 6): Member => ({
  id, name, role, title, city, capacity, email: `${name.toLowerCase().replace(/\s+/g, ".")}@northline.example`,
});

export const demoMembers: Member[] = [
  m("m1", "Areeb Hassan", "Owner", "Founder", "Lahore", 5),
  m("m2", "Mehak Tariq", "Admin", "Operations Lead", "Lahore"),
  m("m3", "Usman Rauf", "Manager", "Engineering Manager", "Islamabad"),
  m("m4", "Nimra Shah", "Member", "Product Designer", "Karachi"),
  m("m5", "Faizan Ali", "Member", "Full-stack Developer", "Lahore", 7),
  m("m6", "Iqra Noor", "Member", "Marketing Specialist", "Faisalabad", 5),
];

function studio(base: Date): Workspace {
  const d = (n: number) => iso(addDays(base, n));
  const mo = (n: number) => iso(addMonths(base, n));
  const c = (id: string, company: string, contact: string, city: string, industry: string, status: Client["status"], retainer: number, since: number): Client => ({
    id, company, contact, city, industry, status, retainer, since: mo(since), phone: `+92 300 000 ${id.slice(1).padStart(4, "0")}`,
    email: `${contact.split(" ")[0].toLowerCase()}@${company.split(" ")[0].toLowerCase()}.example`, notes: "Fictional demo client.",
  });
  const clients = [
    c("c1", "Harbour Logistics", "Saima Javed", "Karachi", "Logistics", "Active", 420000, -11),
    c("c2", "Bloom Dental Group", "Dr. Kamran Yousaf", "Lahore", "Healthcare", "Active", 260000, -9),
    c("c3", "Saffron Foods", "Hina Qadir", "Lahore", "Food & beverage", "Active", 180000, -7),
    c("c4", "Peak Learning", "Rizwan Aslam", "Islamabad", "Education", "Lead", 0, -3),
    c("c5", "Indus Textiles", "Mariam Sohail", "Faisalabad", "Manufacturing", "Active", 350000, -5),
    c("c6", "Orbit Realty", "Adnan Mirza", "Lahore", "Real estate", "Paused", 0, -8),
    c("c7", "Kite Finance", "Sara Anwar", "Karachi", "Fintech", "Lead", 0, -1),
  ];
  const p = (id: string, name: string, clientId: string, status: ProjectStatus, memberIds: string[], start: number, due: number, budget: number, description: string): Project => ({ id, name, clientId, status, memberIds, start: d(start), due: d(due), budget, description });
  const projects = [
    p("p1", "Fleet tracking portal", "c1", "In progress", ["m3", "m5", "m4"], -48, 18, 1850000, "Customer portal showing live shipment status, exceptions and delivery history."),
    p("p2", "Patient booking website", "c2", "In progress", ["m4", "m5", "m2"], -30, 9, 720000, "New website with clinic pages and an appointment request journey."),
    p("p3", "Brand and menu refresh", "c3", "Planning", ["m6", "m4"], -4, 40, 380000, "Updated identity, printed menu system and launch content."),
    p("p4", "ERP reporting module", "c5", "In progress", ["m3", "m5"], -62, 31, 2400000, "Production and dispatch dashboards on top of the existing ERP."),
    p("p5", "Listings migration", "c6", "On hold", ["m5"], -75, 55, 540000, "Moving property listings to a faster platform. Paused at the client's request."),
    p("p6", "Studio website", "", "Completed", ["m1", "m4", "m6"], -110, -12, 0, "Our own site: case studies, services and contact."),
  ];
  let n = 0;
  const t = (title: string, projectId: string, assigneeId: string, status: TaskStatus, priority: Priority, due: number): Task => ({ id: `t${++n}`, title, projectId, assigneeId, status, priority, due: d(due), notes: "", completedAt: status === "Done" ? d(Math.min(due, -1)) : "" });
  const tasks = [
    t("Map shipment status events", "p1", "m3", "Done", "High", -20),
    t("Design exception queue", "p1", "m4", "Done", "Medium", -11),
    t("Build tracking timeline", "p1", "m5", "In progress", "High", 3),
    t("Email alerts for delays", "p1", "m5", "To do", "Medium", 12),
    t("Accessibility pass on portal", "p1", "m4", "To do", "Low", 15),
    t("Clinic page templates", "p2", "m4", "Done", "Medium", -9),
    t("Appointment request form", "p2", "m5", "In review", "Urgent", 1),
    t("Write service descriptions", "p2", "m2", "In progress", "Medium", 4),
    t("Client sign-off on content", "p2", "m2", "To do", "High", 7),
    t("Moodboard and direction", "p3", "m4", "In progress", "Medium", 6),
    t("Launch content calendar", "p3", "m6", "To do", "Low", 20),
    t("Define report metrics", "p4", "m3", "Done", "High", -30),
    t("Dispatch dashboard", "p4", "m5", "In progress", "High", 11),
    t("Role-based access rules", "p4", "m3", "In review", "High", -2),
    t("Data import checks", "p4", "m3", "To do", "Medium", 22),
    t("Audit existing listings", "p5", "m5", "Done", "Low", -40),
    t("Redirect plan", "p5", "m5", "To do", "Medium", 35),
    t("Publish case studies", "p6", "m6", "Done", "Medium", -18),
    t("Final performance review", "p6", "m1", "Done", "Low", -13),
    t("Quarterly client check-ins", "p2", "m1", "To do", "Medium", 2),
  ];
  const month = (n: number) => addMonths(base, n).toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
  const revenue = [820, 910, 870, 1040, 1120, 1080, 1260, 1190, 1340, 1420, 1380, 1560].map((v, i) => ({ month: month(i - 11), revenue: v * 1000, expenses: Math.round(v * (0.58 + (i % 3) * 0.03)) * 1000 }));
  const weeks = [[9, 6], [11, 10], [8, 9], [13, 11], [10, 12], [12, 9], [14, 13], [9, 11]].map(([created, completed], i) => ({ week: addDays(base, (i - 7) * 7).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), created, completed }));
  const at = (h: number) => new Date(base.getTime() - h * 3600_000).toISOString();
  return {
    id: "w1", name: "Northline Studio", members: demoMembers, clients, projects, tasks, revenue, weeks,
    activity: [
      { id: "a1", actorId: "m5", text: "moved “Appointment request form” to In review", at: at(2) },
      { id: "a2", actorId: "m4", text: "completed “Clinic page templates”", at: at(7) },
      { id: "a3", actorId: "m2", text: "added Kite Finance as a lead", at: at(26) },
      { id: "a4", actorId: "m3", text: "updated the deadline on ERP reporting module", at: at(31) },
      { id: "a5", actorId: "m6", text: "created the project Brand and menu refresh", at: at(96) },
    ],
    notices: [
      { id: "n1", title: "Review requested", body: "Faizan asked you to review the appointment request form.", at: at(2), read: false, href: "/app/tasks?task=t7" },
      { id: "n2", title: "Overdue task", body: "Role-based access rules is past its due date.", at: at(20), read: false, href: "/app/tasks?task=t14" },
      { id: "n3", title: "New lead", body: "Kite Finance was added to your client directory.", at: at(26), read: false, href: "/app/clients?client=c7" },
      { id: "n4", title: "Project completed", body: "Studio website was marked as completed.", at: at(280), read: true, href: "/app/projects/p6" },
    ],
  };
}

/** A second, nearly empty workspace shows how the product looks on day one. */
export const emptyWorkspace = (id: string, name: string, owner: Member, base = new Date()): Workspace => ({
  id, name, members: [owner], clients: [], projects: [], tasks: [], activity: [], notices: [],
  revenue: Array.from({ length: 12 }, (_, i) => ({ month: addMonths(base, i - 11).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), revenue: 0, expenses: 0 })),
  weeks: [],
});

export function seed(base = new Date()): State {
  return {
    version: 1,
    activeId: "w1",
    workspaces: [studio(base), emptyWorkspace("w2", "Side Projects", demoMembers[0], base)],
    prefs: { taskView: "board", compact: false, weeklyDigest: true, deadlineAlerts: true, plan: "Professional" },
  };
}
