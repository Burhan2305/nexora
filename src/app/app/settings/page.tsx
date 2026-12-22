"use client";

import { useState } from "react";
import { PageHead, Panel, useData } from "@/components/app/common";
import { Button, Confirm, Field, Segmented } from "@/components/ui";
import { plans } from "@/lib/plans";
import { actions, useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function Toggle({ label, text, on, onChange }: { label: string; text: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span><span className="block text-sm font-semibold">{label}</span><span className="block text-sm text-grey">{text}</span></span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2", on ? "bg-accent" : "bg-[#d8cfdc]")}><span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} /></span>
    </label>
  );
}

export default function Settings() {
  const ws = useData();
  const prefs = useStore()!.prefs;
  const [name, setName] = useState(ws.name);
  const [error, setError] = useState("");
  const [reset, setReset] = useState(false);
  const save = (p: Parameters<typeof actions.setPrefs>[0]) => { actions.setPrefs(p); toast("Preference saved"); };
  return (
    <>
      <PageHead title="Settings" text="Preferences are saved in this browser." />
      <div className="grid max-w-4xl gap-4">
        <Panel title="Workspace">
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return setError("Use at least 2 characters."); setError(""); actions.renameWorkspace(name.trim()); toast("Workspace renamed"); }} className="flex flex-wrap items-end gap-2">
            <Field id="set-name" label="Workspace name" error={error} className="min-w-56 flex-1"><input id="set-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(error)} className="field" /></Field>
            <Button type="submit" disabled={name === ws.name}>Save name</Button>
          </form>
        </Panel>
        <Panel title="Preferences">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2"><span className="text-sm font-semibold">Default task view</span><Segmented label="Default task view" value={prefs.taskView} onChange={(v) => save({ taskView: v })} options={[["list", "List"], ["board", "Board"]]} /></div>
          <div className="divide-y divide-line border-t border-line">
            <Toggle label="Compact text" text="Slightly smaller text across the application." on={prefs.compact} onChange={(v) => save({ compact: v })} />
            <Toggle label="Weekly digest" text="Stored as a preference. This demo sends no email." on={prefs.weeklyDigest} onChange={(v) => save({ weeklyDigest: v })} />
            <Toggle label="Deadline alerts" text="Stored as a preference for a future notification service." on={prefs.deadlineAlerts} onChange={(v) => save({ deadlineAlerts: v })} />
          </div>
        </Panel>
        <Panel title="Plan">
          <p className="mb-4 text-sm text-grey">Fictional demo pricing. Switching plans changes a label only; nothing is charged.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {plans.map((p) => (
              <button key={p.name} type="button" aria-pressed={prefs.plan === p.name} onClick={() => save({ plan: p.name })} className={cn("rounded-lg border p-4 text-left transition-colors", prefs.plan === p.name ? "border-accent bg-wash" : "border-line hover:border-ink")}>
                <span className="block font-semibold">{p.name}</span><span className="block text-sm text-grey">{p.price}{p.per}</span>
                <span className="mt-2 block text-xs font-semibold text-accent">{prefs.plan === p.name ? "Current plan" : "Switch (demo)"}</span>
              </button>
            ))}
          </div>
        </Panel>
        <section id="data" className="card p-5">
          <h2 className="display text-lg">Demo data</h2>
          <p className="mt-1 text-sm text-grey">Restore the original sample workspaces. Your changes in this browser will be lost.</p>
          <Button variant="danger" className="mt-4" onClick={() => setReset(true)}>Reset demo workspace</Button>
        </section>
      </div>
      {reset && <Confirm title="Reset demo data?" text="All projects, tasks, clients, workspaces and preferences return to the original sample data." action="Reset everything" onClose={() => setReset(false)} onConfirm={() => { actions.reset(); setName("Northline Studio"); toast("Demo data restored"); }} />}
    </>
  );
}
