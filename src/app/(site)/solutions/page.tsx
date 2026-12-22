import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/marketing/Blocks";
import { Solutions } from "@/components/marketing/Solutions";

export const metadata: Metadata = { title: "Solutions" };

export default function SolutionsPage() {
  return (
    <>
      <PageHero label="Solutions" title="Shaped around how you work." text="The same connected workspace, seen from six kinds of business." />
      <section className="wrap py-16 lg:py-24"><Solutions /></section>
      <CtaBand />
    </>
  );
}
