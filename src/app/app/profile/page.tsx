"use client";

import { useState } from "react";
import { PageHead, Panel, useData } from "@/components/app/common";
import { Workload } from "@/components/app/team";
import { Avatar, Button, ButtonLink, Field } from "@/components/ui";
import { auth, useSession } from "@/lib/auth";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { emailOk, openTasks } from "@/lib/utils";

export default function Profile() {
  const ws = useData();
  const session = useSession()!;
  const me = ws.members.find((m) => m.id === "m1") ?? ws.members[0];
  const [v, setV] = useState({ name: session.name, email: session.email, title: me.title, city: me.city });
  const [errors, setErrors] = useState<Partial<typeof v>>({});
  const field = (k: keyof typeof v, label: string, type = "text") => (
    <Field id={`pr-${k}`} label={label} error={errors[k]}><input id={`pr-${k}`} type={type} value={v[k]} maxLength={60} onChange={(e) => setV({ ...v, [k]: e.target.value })} aria-invalid={Boolean(errors[k])} className="field" /></Field>
  );
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: Partial<typeof v> = {};
    if (v.name.trim().length < 3) found.name = "Enter your name.";
    if (!emailOk(v.email)) found.email = "Enter a valid email address.";
    setErrors(found);
    if (Object.keys(found).length) return;
    auth.signUp(v.name, v.email);
    actions.saveMember({ ...me, name: v.name.trim(), email: v.email.trim(), title: v.title.trim(), city: v.city.trim() });
    toast("Profile saved");
  }
  return (
    <>
      <PageHead title="Profile" text="Your demo account in this browser." />
      <div className="grid max-w-5xl gap-4 lg:grid-cols-3">
        <Panel title="Account" className="lg:col-span-2">
          <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            {field("name", "Full name")}{field("email", "Email", "email")}{field("title", "Job title")}{field("city", "City")}
            <div className="sm:col-span-2"><Button type="submit">Save profile</Button></div>
          </form>
        </Panel>
        <Panel title="Your work">
          <div className="mb-4 flex items-center gap-3"><Avatar name={me.name} className="size-14 text-base" /><div><p className="font-semibold">{me.name}</p><p className="text-sm text-grey">{me.role}</p></div></div>
          <Workload open={openTasks(ws, me.id).length} capacity={me.capacity} />
          <ButtonLink href={`/app/team/${me.id}`} variant="secondary" className="mt-4 w-full">View my tasks</ButtonLink>
        </Panel>
      </div>
    </>
  );
}
