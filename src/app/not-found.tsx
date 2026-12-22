import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="dark flex min-h-dvh flex-col items-center justify-center gap-6 bg-night px-6 text-center text-white">
      <Logo />
      <h1 className="display text-4xl sm:text-6xl">This page isn&apos;t in the workspace.</h1>
      <p className="flex gap-6 font-semibold text-apricot"><Link href="/">Home</Link><Link href="/app">Dashboard</Link></p>
    </main>
  );
}
