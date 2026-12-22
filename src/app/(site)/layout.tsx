import { Footer, Header } from "@/components/marketing/Chrome";
import { PageMotion } from "@/components/marketing/Motion";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="fixed top-3 left-3 z-[90] -translate-y-24 rounded-md bg-accent px-4 py-3 text-sm font-semibold text-white focus:translate-y-0">Skip to content</a>
      <Header />
      <main id="main"><PageMotion>{children}</PageMotion></main>
      <Footer />
    </>
  );
}
