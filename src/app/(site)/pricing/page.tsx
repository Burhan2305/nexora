import type { Metadata } from "next";
import { CtaBand, Intro, PageHero } from "@/components/marketing/Blocks";
import { Faq, Pricing } from "@/components/marketing/Sections";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <>
      <PageHero label="Pricing" title="Clear plans in rupees." text="Fictional demo pricing to show how plans would be presented. Nothing is charged." />
      <section className="wrap py-16 lg:py-24"><h2 className="sr-only">Plans</h2><Pricing /></section>
      <section id="faq" className="wrap grid gap-10 pb-24 lg:grid-cols-[0.8fr_1.2fr]"><Intro label="FAQ" title="Before you choose." text="Short answers about the demo." /><Faq /></section>
      <CtaBand />
    </>
  );
}
