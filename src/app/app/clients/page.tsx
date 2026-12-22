"use client";

import { Mail, MapPin, Phone, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageHead, useData } from "@/components/app/common";
import { ClientForm } from "@/components/app/forms";
import { Avatar, Badge, Button, Confirm, EmptyState, Modal } from "@/components/ui";
import { long } from "@/lib/dates";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { clientStatuses, type Client } from "@/lib/types";
import { pkr } from "@/lib/utils";

function Clients() {
  const ws = useData();
  const linked = useSearchParams().get("client");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<string | null>(linked);
  const [editing, setEditing] = useState<Client | "new" | null>(null);
  const [removing, setRemoving] = useState<Client | null>(null);
  const [seen, setSeen] = useState(linked);
  if (linked !== seen) {
    setSeen(linked);
    if (linked) setOpen(linked);
  }
  const list = ws.clients.filter((c) => [c.company, c.contact, c.city, c.industry].join(" ").toLowerCase().includes(q.trim().toLowerCase()) && (!status || c.status === status)).sort((a, b) => a.company.localeCompare(b.company));
  const current = ws.clients.find((c) => c.id === open);
  const related = current ? ws.projects.filter((p) => p.clientId === current.id) : [];

  return (
    <>
      <PageHead title="Clients" text={`${ws.clients.length} companies, all fictional`}>
        <Button onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden="true" />Add client</Button>
      </PageHead>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <div className="relative"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey" aria-hidden="true" /><input type="search" aria-label="Search clients" placeholder="Search company, contact, city or industry" value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-9" /></div>
        <select aria-label="Filter by client status" value={status} onChange={(e) => setStatus(e.target.value)} className="field sm:!w-48"><option value="">All statuses</option>{clientStatuses.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {list.length === 0 ? (
        <EmptyState title={ws.clients.length ? "No clients match" : "No clients yet"} text={ws.clients.length ? "Try another search or status." : "Add a client to connect projects and contact details."}>
          {ws.clients.length ? <Button variant="secondary" onClick={() => { setQ(""); setStatus(""); }}>Clear filters</Button> : <Button onClick={() => setEditing("new")}>Add your first client</Button>}
        </EmptyState>
      ) : (
        <div className="card relative overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-grey uppercase"><tr>{["Company", "Contact", "Status", "Projects", "Monthly value", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{h || <span className="sr-only">Open</span>}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((c) => (
                <tr key={c.id} className="hover:bg-paper/70">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={c.company} className="rounded-md" /><span className="min-w-0"><span className="block font-semibold">{c.company}</span><span className="block text-grey">{[c.industry, c.city].filter(Boolean).join(" · ")}</span></span></div></td>
                  <td className="px-4 py-3">{c.contact}<span className="block text-grey">{c.email}</span></td>
                  <td className="px-4 py-3"><Badge>{c.status}</Badge></td>
                  <td className="num px-4 py-3">{ws.projects.filter((p) => p.clientId === c.id).length}</td>
                  <td className="num px-4 py-3 whitespace-nowrap">{c.retainer ? pkr(c.retainer) : "None"}</td>
                  <td className="px-4 py-3 text-right"><Button size="sm" variant="secondary" onClick={() => setOpen(c.id)}>View<span className="sr-only"> {c.company}</span></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {current && !editing && !removing && (
        <Modal title={current.company} onClose={() => setOpen(null)}>
          <div className="flex flex-wrap items-center gap-2"><Badge>{current.status}</Badge><span className="text-sm text-grey">{current.industry || "Industry not set"} · client since {long(current.since)}</span></div>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="font-semibold">{current.contact}</li>
            <li className="flex items-center gap-2"><Mail className="size-4 text-grey" aria-hidden="true" /><span className="break-all">{current.email}</span></li>
            <li className="flex items-center gap-2"><Phone className="size-4 text-grey" aria-hidden="true" />{current.phone || "No phone"}</li>
            <li className="flex items-center gap-2"><MapPin className="size-4 text-grey" aria-hidden="true" />{current.city || "City not set"}</li>
          </ul>
          {current.notes && <p className="mt-4 rounded-md bg-paper p-3 text-sm break-words">{current.notes}</p>}
          <h3 className="mt-5 mb-2 text-sm font-semibold">Related projects</h3>
          {related.length ? <ul className="divide-y divide-line border-y border-line">{related.map((p) => <li key={p.id}><Link href={`/app/projects/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-accent"><span className="truncate font-semibold">{p.name}</span><Badge>{p.status}</Badge></Link></li>)}</ul> : <p className="text-sm text-grey">No projects linked yet.</p>}
          <div className="mt-6 flex justify-between gap-2"><Button variant="ghost" className="text-bad" onClick={() => setRemoving(current)}>Delete client</Button><Button onClick={() => setEditing(current)}>Edit client</Button></div>
        </Modal>
      )}
      {editing && <ClientForm client={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      {removing && <Confirm title="Delete client?" text={`${removing.company} will be removed. Its projects stay and become internal.`} action="Delete client" onClose={() => setRemoving(null)} onConfirm={() => { actions.deleteClient(removing); setOpen(null); toast("Client deleted"); }} />}
    </>
  );
}

export default function ClientsPage() {
  return <Suspense fallback={<p role="status" className="text-grey">Loading clients…</p>}><Clients /></Suspense>;
}
