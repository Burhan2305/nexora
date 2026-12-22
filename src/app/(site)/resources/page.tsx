import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/marketing/Blocks";

export const metadata: Metadata = { title: "Resources" };

const guides = [
  ["Set up your first workspace", "4 min", ["Open the workspace switcher in the sidebar and choose New workspace.", "Add a client, then a project linked to that client.", "Create three tasks with an owner and a due date. Progress starts calculating as you complete them."]],
  ["Run a weekly planning session", "5 min", ["Start on the dashboard and read upcoming deadlines.", "Switch Tasks to board view and filter by one person at a time.", "Drag anything blocked back to To do, and check workload on the Team page before assigning more."]],
  ["Keep client records useful", "3 min", ["Give every client a named contact and a status.", "Use Lead for conversations that haven't become work.", "Open a client to see every related project in one place."]],
  ["Read the analytics honestly", "4 min", ["Completion shows share of tasks done, not effort.", "Compare 6 and 12 month ranges before drawing conclusions.", "Export CSV when you need the figures elsewhere. In this demo they are all fictional."]],
] as const;

export default function Resources() {
  return (
    <>
      <PageHero label="Resources" title="Short guides for real working weeks." text="Practical walkthroughs of the demo product." />
      <section className="wrap py-16 lg:py-24">
        <h2 className="display text-3xl">Guides</h2>
        <div className="mt-8 border-t border-line">
          {guides.map(([t, time, steps]) => (
            <details key={t} className="group border-b border-line">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 py-6"><span className="display text-xl sm:text-2xl">{t}</span><span className="text-sm text-grey">{time} read · <span className="font-semibold text-accent group-open:hidden">Open</span><span className="hidden font-semibold text-accent group-open:inline">Close</span></span></summary>
              <ol className="mb-6 max-w-2xl list-decimal space-y-2 pl-5 text-grey">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </details>
          ))}
        </div>
        <h2 id="shortcuts" className="display mt-20 text-3xl">Keyboard shortcuts</h2>
        <dl className="mt-6 max-w-xl divide-y divide-line border-y border-line text-sm">
          {[["Ctrl or Cmd + K", "Search the workspace"], ["Enter (in search)", "Open the first result"], ["Escape", "Close dialogs and menus"], ["Space, then arrows", "Move a focused task handle on the board"]].map(([k, d]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="font-semibold">{k}</dt><dd className="text-right text-grey">{d}</dd></div>)}
        </dl>
      </section>
      <CtaBand />
    </>
  );
}
