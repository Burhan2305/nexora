import { ArrowRight, Command, HardDrive, Layers, Zap } from "lucide-react";
import { CtaBand, Intro, Showcase } from "@/components/marketing/Blocks";
import { HeroApp } from "@/components/marketing/Previews";
import { Faq, Pricing } from "@/components/marketing/Sections";
import { ButtonLink } from "@/components/ui";

const benefits = [
  [Layers, "Everything connected", "A task knows its project, the project knows its client, and the numbers follow."],
  [Zap, "Fast by habit", "Create, move and edit in place. No page of settings between you and the work."],
  [Command, "Find anything", "Press Ctrl K to jump to a project, task, client or teammate."],
  [HardDrive, "Yours to explore", "The demo keeps your changes in this browser and resets in one click."],
] as const;

const steps = [
  ["Organize your workspace", "Add projects, clients and teammates. Switch between workspaces for separate businesses."],
  ["Manage your work", "Plan tasks with owners, priorities and due dates, then move them across the board."],
  ["Measure your progress", "Watch completion, workload and revenue trends update as the work moves."],
];

const voices = [
  ["We stopped asking “where is that up to?” because the board already answers it.", "Sample founder", "Fictional software agency"],
  ["Client details and their projects finally live in the same place.", "Sample operations lead", "Fictional marketing studio"],
  ["I can see who is overloaded before I promise a date.", "Sample project manager", "Fictional product team"],
];

export default function Home() {
  return (
    <>
      <section className="dark relative overflow-hidden bg-night text-white">
        <div aria-hidden="true" className="grid-bg absolute inset-0" />
        <div className="wrap relative pt-16 lg:pt-20">
          <div>
            <h1 data-hero data-hero-title className="display text-[clamp(2.75rem,1rem+7vw,6.75rem)] leading-[0.98]">Run your business. <span className="block text-apricot">Not your busywork.</span></h1>
            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <p data-hero className="max-w-lg text-lg text-fog">Projects, clients, teams and performance — everything your business needs, connected in one intelligent workspace.</p>
              <div data-hero className="flex flex-wrap gap-3">
                <ButtonLink href="/signup" size="lg" variant="light">Start Free Trial <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>
                <ButtonLink href="/product" size="lg" variant="outline">Explore the Platform</ButtonLink>
              </div>
            </div>
          </div>
          <div data-hero className="mt-12 pb-16 lg:mt-16 lg:pb-24"><div data-tilt><HeroApp /></div><p className="mt-4 text-center text-xs text-fog">A live preview built from the product itself, filled with fictional demo data.</p></div>
        </div>
      </section>

      <section aria-label="Who it is for" className="border-b border-line bg-white">
        <ul className="wrap flex flex-wrap justify-center gap-x-10 gap-y-2 py-6 text-sm font-semibold text-grey">{["Startups", "Software agencies", "Freelancers", "Small businesses", "Growing companies", "Project teams"].map((a) => <li key={a}>{a}</li>)}</ul>
      </section>

      <Showcase />

      <section className="border-y border-line bg-white py-24">
        <div className="wrap">
          <Intro label="Why NEXORA" title="Less switching. More finishing." text="Four decisions that shape how the product behaves." />
          <ul className="mt-14 grid border-t border-line sm:grid-cols-2">
            {benefits.map(([Icon, t, d], i) => <li data-reveal key={t} className={`border-b border-line py-8 sm:pr-10 ${i % 2 ? "sm:border-l sm:pl-10" : ""}`}><Icon className="size-6 text-accent" aria-hidden="true" /><h3 className="display mt-4 text-xl">{t}</h3><p className="mt-2 text-grey">{d}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="dark bg-midnight py-24 text-white">
        <div className="wrap">
          <Intro dark label="How it works" title="Three steps to a calmer week." text="No migration project required to try it." />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-xl bg-white/12 lg:grid-cols-3">
            {steps.map(([t, d], i) => <li data-reveal key={t} className="bg-midnight p-8"><span className="display num text-5xl text-apricot">0{i + 1}</span><h3 className="display mt-6 text-xl">{t}</h3><p className="mt-2 text-fog">{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="wrap py-24 lg:py-32">
        <Intro center label="Pricing" title="Start free. Grow when you need to." text="Choose a plan to compare what it includes." />
        <div className="mt-14"><Pricing compare={false} /></div>
        <p className="mt-6 text-center"><ButtonLink href="/pricing" variant="secondary">Compare all features</ButtonLink></p>
      </section>

      <section className="border-y border-line bg-white py-24">
        <div className="wrap">
          <Intro label="Demo testimonials" title="The feeling we're designing for." text="These quotes are invented to illustrate the product. They are not from real customers." />
          <ul className="mt-12 grid gap-4 lg:grid-cols-3">{voices.map(([q, who, org]) => <li data-reveal key={who} className="flex flex-col rounded-xl border border-line bg-paper p-6"><blockquote className="display text-xl leading-snug">“{q}”</blockquote><p className="mt-6 text-sm font-semibold">{who}<span className="block font-normal text-grey">{org} · demo content</span></p></li>)}</ul>
        </div>
      </section>

      <section className="wrap grid gap-10 py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <Intro label="FAQ" title="Straight answers." text="Including the ones about this being a demo." />
        <Faq />
      </section>
      <CtaBand />
    </>
  );
}
