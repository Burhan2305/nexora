"use client";

import { useEffect } from "react";
import { useWorkspace } from "@/lib/store";
import type { Workspace } from "@/lib/types";

export function PageHead({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  useEffect(() => {
    document.title = `${title} | NEXORA`;
  }, [title]);
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="display text-[1.75rem] break-words sm:text-[2rem]">{title}</h1>
        <p className="mt-1 text-sm text-grey">{text}</p>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

/** Pages render only once the shell has data, so the workspace is always present here. */
export function useData(): Workspace {
  return useWorkspace()!;
}

export const nameOf = (w: Workspace, memberId: string) => w.members.find((m) => m.id === memberId)?.name ?? "Unassigned";
export const clientOf = (w: Workspace, clientId: string) => w.clients.find((c) => c.id === clientId)?.company ?? "Internal";
export const projectOf = (w: Workspace, projectId: string) => w.projects.find((p) => p.id === projectId)?.name ?? "No project";

export function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 p-4 sm:p-5 ${className ?? ""}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="display text-lg">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
