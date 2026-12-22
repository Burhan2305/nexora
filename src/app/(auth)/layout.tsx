import { Check } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="dark relative hidden overflow-hidden bg-night p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="grid-bg absolute inset-0" />
        <Link href="/" className="relative self-start" aria-label="NEXORA home"><Logo /></Link>
        <div className="relative">
          <p className="display max-w-md text-5xl">One workspace. <span className="text-apricot">Complete control.</span></p>
          <ul className="mt-8 space-y-3 text-fog">{["Projects, tasks and clients, connected", "Changes saved in your browser", "Fictional demo data you can reset"].map((t) => <li key={t} className="flex gap-3"><Check className="mt-1 size-4 text-apricot" aria-hidden="true" />{t}</li>)}</ul>
        </div>
        <p className="relative text-sm text-fog">Demonstration authentication. There is no production sign-in server.</p>
      </aside>
      <main className="flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-block lg:hidden" aria-label="NEXORA home"><Logo /></Link>
          <Suspense fallback={<p role="status" className="min-h-96 text-grey">Loading…</p>}>{children}</Suspense>
        </div>
      </main>
    </div>
  );
}
