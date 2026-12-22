"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHead, useData } from "@/components/app/common";
import { Workload } from "@/components/app/team";
import { Avatar, Badge, Button, EmptyState } from "@/components/ui";
import { roles } from "@/lib/types";
import { openTasks } from "@/lib/utils";

export default function Team() {
  const ws = useData();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const list = ws.members.filter((m) => (m.name + m.title).toLowerCase().includes(q.trim().toLowerCase()) && (!role || m.role === role));
  return (
    <>
      <PageHead title="Team" text="Fictional demo accounts and their current workload." />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <div className="relative"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey" aria-hidden="true" /><input type="search" aria-label="Search team" placeholder="Search by name or title" value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-9" /></div>
        <select aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)} className="field sm:!w-48"><option value="">All roles</option>{roles.map((r) => <option key={r}>{r}</option>)}</select>
      </div>
      {list.length === 0 ? (
        <EmptyState title="Nobody matches" text="Try another name or role."><Button variant="secondary" onClick={() => { setQ(""); setRole(""); }}>Clear filters</Button></EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => (
            <li key={m.id}>
              <Link href={`/app/team/${m.id}`} className="card block h-full p-5 transition-colors hover:border-accent">
                <div className="flex items-start gap-3"><Avatar name={m.name} className="size-12 text-sm" /><div className="min-w-0 flex-1"><h2 className="display truncate text-lg">{m.name}</h2><p className="truncate text-sm text-grey">{m.title} · {m.city}</p></div><Badge tone={m.role === "Owner" ? "Planning" : "Low"}>{m.role}</Badge></div>
                <div className="mt-5"><Workload open={openTasks(ws, m.id).length} capacity={m.capacity} /></div>
                <p className="mt-3 text-sm text-grey">{ws.projects.filter((p) => p.memberIds.includes(m.id) && p.status !== "Completed").length} open projects</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
