"use client";

import { Check, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui";
import { comparison, plans } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const faqs = [
  ["Is NEXORA a real product?", "No. It is a demonstration built to show what a business management platform can look and feel like. The application works in your browser with fictional data."],
  ["Where is my data stored?", "Only in this browser's local storage. Nothing you type is sent to a server, and clearing your browser data removes it."],
  ["Do I need to pay?", "No. Plans and prices are fictional, and no payment details are collected anywhere."],
  ["Can I try it without signing up?", "Yes. Use the demo access button on the login screen to open the dashboard straight away."],
  ["Can my team use it together?", "Not in this demo: there is no shared backend. The structure is ready for a real authentication and database service."],
  ["How do I start again?", "Open Settings and choose Reset demo workspace."],
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <MotionConfig reducedMotion="user">
      <ul className="border-t border-line">
        {faqs.map(([q, a], i) => (
          <li key={q} className="border-b border-line">
            <h3><button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="display flex w-full items-center justify-between gap-4 py-5 text-left text-lg">{q}{open === i ? <Minus className="size-5 shrink-0 text-accent" aria-hidden="true" /> : <Plus className="size-5 shrink-0 text-accent" aria-hidden="true" />}</button></h3>
            <div id={`faq-${i}`}>
              <AnimatePresence initial={false}>
                {open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="max-w-[62ch] pb-5 text-grey">{a}</p></motion.div>}
              </AnimatePresence>
            </div>
          </li>
        ))}
      </ul>
    </MotionConfig>
  );
}

export function Pricing({ compare = true }: { compare?: boolean }) {
  const [pick, setPick] = useState("Professional");
  const chosen = plans.find((p) => p.name === pick)!;
  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => {
          const on = pick === p.name;
          return (
            <div key={p.name} data-reveal className={cn("flex flex-col rounded-xl border p-6 transition-colors duration-300", on ? "dark border-night bg-night text-white" : "border-line bg-white")}>
              <div className="flex items-center justify-between"><h3 className="display text-xl">{p.name}</h3>{on && <span className="rounded bg-accent px-2 py-0.5 text-xs font-semibold">Selected</span>}</div>
              <p className={cn("mt-1 text-sm", on ? "text-fog" : "text-grey")}>{p.line}</p>
              <p className="mt-6"><span className="display num text-4xl">{p.price}</span><span className={on ? "text-fog" : "text-grey"}>{p.per}</span></p>
              <ul className="mt-6 mb-8 space-y-2.5 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2.5"><Check className={cn("mt-0.5 size-4 shrink-0", on ? "text-apricot" : "text-accent")} aria-hidden="true" />{f}</li>)}</ul>
              <button type="button" aria-pressed={on} onClick={() => setPick(p.name)} className={cn("mt-auto min-h-11 rounded-md border text-sm font-semibold", on ? "border-white/25" : "border-[#d8cfdc] hover:border-ink")}>{on ? `${p.name} selected` : `Select ${p.name}`}</button>
              {on && <ButtonLink href={`/signup?plan=${p.name}`} variant="light" className="mt-2">{p.cta}</ButtonLink>}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-grey">Fictional demo pricing. No payment is requested or processed.</p>
      {compare && (
        <div className="mt-14">
          <h3 className="display text-2xl">Compare plans</h3>
          <p className="mt-1 text-sm text-grey">Highlighted column: {chosen.name}</p>
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead><tr className="border-b border-line"><th scope="col" className="p-4">Feature</th>{plans.map((p) => <th key={p.name} scope="col" className={cn("p-4", pick === p.name && "bg-wash")}>{p.name}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{comparison.map(([f, ...v]) => <tr key={f}><th scope="row" className="p-4 font-medium">{f}</th>{v.map((x, i) => <td key={i} className={cn("p-4", pick === plans[i].name && "bg-wash", x === "Not included" && "text-grey")}>{x}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
