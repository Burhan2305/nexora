"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHead, useData } from "@/components/app/common";
import { Button, EmptyState, Segmented } from "@/components/ui";
import { ago } from "@/lib/dates";
import { actions } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export default function Notifications() {
  const ws = useData();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const unread = ws.notices.filter((n) => !n.read);
  const list = tab === "all" ? ws.notices : unread;
  return (
    <>
      <PageHead title="Notifications" text={`${unread.length} unread`}>
        <Segmented label="Show" value={tab} onChange={setTab} options={[["all", "All"], ["unread", "Unread"]]} />
        <Button variant="secondary" disabled={!unread.length} onClick={() => { actions.readNotice("all"); toast("All marked as read"); }}>Mark all read</Button>
        <Button variant="ghost" disabled={unread.length === ws.notices.length} onClick={() => { actions.clearRead(); toast("Read notifications cleared"); }}>Clear read</Button>
      </PageHead>
      {list.length === 0 ? <EmptyState title="You're all caught up" text="New activity that needs you will appear here." /> : (
        <ul className="card divide-y divide-line">
          {list.map((n) => (
            <li key={n.id} className={cn("flex flex-wrap items-center gap-3 p-4", !n.read && "bg-wash/50")}>
              <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", n.read ? "bg-line" : "bg-accent")} />
              <div className="min-w-0 flex-1 basis-52"><h2 className="text-sm font-semibold">{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</h2><p className="text-sm text-grey">{n.body}</p><p className="text-xs text-grey">{ago(n.at)}</p></div>
              <div className="flex gap-2">
                {!n.read && <Button size="sm" variant="ghost" onClick={() => actions.readNotice(n.id)}>Mark read</Button>}
                <Link href={n.href} onClick={() => actions.readNotice(n.id)} className="inline-flex min-h-9 items-center rounded-md border border-[#d8cfdc] bg-white px-3 text-sm font-semibold hover:border-ink">Open<span className="sr-only">: {n.title}</span></Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
