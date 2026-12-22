import type { Metadata } from "next";
import { CtaBand, PageHero, Showcase } from "@/components/marketing/Blocks";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Product" };

export default function Product() {
  return (
    <>
      <PageHero label="The platform" title="Five tools you can finally close." text="Projects, tasks, clients, team and analytics share one set of data. Try the interactive previews below, then open the full application.">
        <ButtonLink href="/app" variant="light" size="lg">Open the application</ButtonLink>
        <ButtonLink href="/pricing" variant="outline" size="lg">See pricing</ButtonLink>
      </PageHero>
      <nav aria-label="Product areas" className="border-b border-line bg-white">
        <ul className="wrap flex gap-6 overflow-x-auto py-3 text-sm font-semibold whitespace-nowrap">{[["projects", "Projects"], ["tasks", "Tasks"], ["clients", "Clients"], ["team", "Team"], ["analytics", "Analytics"]].map(([id, l]) => <li key={id}><a href={`#${id}`} className="inline-block py-1 text-grey hover:text-accent">{l}</a></li>)}</ul>
      </nav>
      <Showcase />
      <CtaBand />
    </>
  );
}
