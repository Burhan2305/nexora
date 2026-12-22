"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { AnalyticsPreview, ClientsPreview, MiniBoard, ProjectsPreview, TeamPreview } from "@/components/marketing/Previews";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/utils";

const list = [
  { id: "startups", name: "Startups", line: "Ship the roadmap without hiring a coordinator.", points: ["One board for product and growth work", "Priorities everyone can see", "Free plan to begin"], view: "board" },
  { id: "agencies", name: "Software agencies", line: "Keep every client project on budget and on date.", points: ["Projects linked to client records", "Team capacity before you commit", "Deadlines in one list"], view: "projects" },
  { id: "freelancers", name: "Freelancers", line: "Look as organised as a studio of ten.", points: ["Client contacts and retainers", "Due dates that surface themselves", "No setup ceremony"], view: "clients" },
  { id: "small", name: "Small businesses", line: "Replace the spreadsheet only one person understands.", points: ["Shared records", "Simple statuses", "Readable reports"], view: "analytics" },
  { id: "growing", name: "Growing companies", line: "Add teams without losing the thread.", points: ["Separate workspaces", "Role labels", "Trends over time"], view: "analytics" },
  { id: "teams", name: "Project teams", line: "Know what changed and what is next.", points: ["Activity history", "Workload overview", "Assigned task lists"], view: "team" },
];

export function Solutions() {
  const [id, setId] = useState("agencies");
  const s = list.find((x) => x.id === id)!;
  return (
    <MotionConfig reducedMotion="user">
      <div role="tablist" aria-label="Who it is for" className="flex gap-2 overflow-x-auto pb-2">
        {list.map((x) => <button key={x.id} role="tab" type="button" aria-selected={id === x.id} aria-controls="solution" onClick={() => setId(x.id)} className={cn("min-h-11 rounded-md border px-4 text-sm font-semibold whitespace-nowrap", id === x.id ? "border-night bg-night text-white" : "border-line bg-white hover:border-ink")}>{x.name}</button>)}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={id} id="solution" role="tabpanel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-10">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="display text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">{s.line}</h2>
            <div><ul className="space-y-2">{s.points.map((p) => <li key={p} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />{p}</li>)}</ul><div className="mt-5"><ButtonLink href="/signup">Start Free Trial</ButtonLink></div></div>
          </div>
          <div className="mt-10">{s.view === "board" ? <MiniBoard /> : s.view === "projects" ? <ProjectsPreview /> : s.view === "clients" ? <ClientsPreview /> : s.view === "team" ? <TeamPreview /> : <AnalyticsPreview />}</div>
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
