import { ArrowRight } from "lucide-react";
import { AnalyticsPreview, ClientsPreview, MiniBoard, ProjectsPreview, TeamPreview } from "@/components/marketing/Previews";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/utils";

export function Intro({ label, title, text, dark, center }: { label: string; title: string; text: string; dark?: boolean; center?: boolean }) {
  return (
    <div className={cn(center && "mx-auto text-center", "max-w-2xl")}>
      <p data-reveal className={cn("label", dark ? "text-apricot" : "text-accent")}>{label}</p>
      <h2 data-reveal className="display mt-3 text-[clamp(2rem,1.3rem+2.6vw,3.25rem)]">{title}</h2>
      <p data-reveal className={cn("mt-4 text-lg", dark ? "text-fog" : "text-grey", center && "mx-auto max-w-xl")}>{text}</p>
    </div>
  );
}

const Points = ({ items, dark }: { items: [string, string][]; dark?: boolean }) => (
  <dl className="mt-8 space-y-4">
    {items.map(([t, d]) => <div data-reveal key={t} className={cn("border-l-2 pl-4", dark ? "border-apricot" : "border-accent")}><dt className="font-semibold">{t}</dt><dd className={cn("text-sm", dark ? "text-fog" : "text-grey")}>{d}</dd></div>)}
  </dl>
);

/** Five product areas, each composed differently. */
export function Showcase() {
  return (
    <>
      <section id="projects" className="wrap grid items-center gap-12 py-24 lg:grid-cols-[0.8fr_1.2fr] lg:py-32">
        <div>
          <Intro label="Project management" title="Every project, in plain sight." text="Status, people, budget and deadline sit together, so nobody needs a status meeting to find them." />
          <Points items={[["Progress that updates itself", "Calculated from the tasks your team completes."], ["Clear ownership", "Assign members and see who carries what."]]} />
        </div>
        <div data-reveal><ProjectsPreview /></div>
      </section>

      <section id="tasks" className="dark bg-night py-24 text-white lg:py-32">
        <div className="wrap">
          <Intro center dark label="Task management" title="From to do to done, without the chasing." text="Switch between list and board, filter by person or priority, and drag work forward." />
          <div data-reveal className="mt-14 rounded-xl border border-white/15 bg-paper p-3 text-ink sm:p-4"><MiniBoard /></div>
        </div>
      </section>

      <section id="clients" className="wrap grid items-center gap-12 py-24 lg:grid-cols-[1.25fr_0.75fr] lg:py-32">
        <div data-reveal className="max-lg:order-last"><ClientsPreview /></div>
        <div>
          <Intro label="Client management" title="Know the relationship, not just the invoice." text="Contacts, company details, status and every related project in one record." />
          <div data-reveal className="mt-8"><ButtonLink href="/app/clients" variant="secondary">Open the client directory <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink></div>
        </div>
      </section>

      <section id="team" className="bg-wash py-24 lg:py-32">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <Intro label="Team collaboration" title="Balance the load before it breaks." text="See who is free, who is stretched and what changed since this morning." />
            <p data-reveal className="max-w-md text-grey lg:justify-self-end">Roles label who can do what. Activity keeps a shared memory of decisions, moves and new work.</p>
          </div>
          <div data-reveal className="mt-14"><TeamPreview /></div>
        </div>
      </section>

      <section id="analytics" className="wrap py-24 lg:py-32">
        <Intro center label="Analytics and reporting" title="Answers, without building a spreadsheet." text="Completion, performance, revenue, client growth and productivity, with tooltips and CSV export." />
        <div data-reveal className="mt-14"><AnalyticsPreview /></div>
      </section>
    </>
  );
}

export function CtaBand() {
  return (
    <section className="dark relative overflow-hidden bg-night py-24 text-center text-white">
      <div aria-hidden="true" className="grid-bg absolute inset-0" />
      <div className="wrap relative">
        <h2 data-reveal className="display mx-auto max-w-3xl text-[clamp(2.25rem,1.4rem+3.4vw,4rem)]">One workspace. Complete control.</h2>
        <p data-reveal className="mx-auto mt-4 max-w-xl text-fog">Open the demo and move a project forward in under a minute.</p>
        <div data-reveal className="mt-8 flex flex-wrap justify-center gap-3"><ButtonLink href="/signup" size="lg" variant="light">Start Free Trial</ButtonLink><ButtonLink href="/login" size="lg" variant="outline">Use demo access</ButtonLink></div>
      </div>
    </section>
  );
}

export function PageHero({ label, title, text, children }: { label: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <header className="dark relative overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="grid-bg absolute inset-0" />
      <div className="wrap relative py-20 lg:py-28">
        <p data-hero className="label text-apricot">{label}</p>
        <h1 data-hero data-hero-title className="display mt-4 max-w-4xl text-[clamp(2.5rem,1.4rem+4.6vw,4.75rem)]">{title}</h1>
        <p data-hero className="mt-5 max-w-2xl text-lg text-fog">{text}</p>
        {children && <div data-hero className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}
