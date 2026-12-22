import { PageHero } from "@/components/marketing/Blocks";

export function TextPage({ label, title, text, sections }: { label: string; title: string; text: string; sections: { id?: string; h: string; p: string }[] }) {
  return (
    <>
      <PageHero label={label} title={title} text={text} />
      <div className="wrap max-w-3xl py-16 lg:py-24">
        {sections.map((s) => <section key={s.h} id={s.id} className="border-b border-line py-8 first:pt-0 last:border-0"><h2 className="display text-2xl">{s.h}</h2><p className="mt-3 text-grey">{s.p}</p></section>)}
      </div>
    </>
  );
}
