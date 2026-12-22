"use client";

import { Github, Linkedin, Menu, Twitter, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { useSession } from "@/lib/auth";
import { motionAllowed, useClient } from "@/lib/motion";
import { cn, emailOk } from "@/lib/utils";

const nav = [["/product", "Product"], ["/solutions", "Solutions"], ["/pricing", "Pricing"], ["/resources", "Resources"]] as const;

export function Header() {
  const path = usePathname();
  const session = useSession();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("locked");
    document.getElementById("main")?.setAttribute("inert", "");
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", key);
    return () => {
      document.body.classList.remove("locked");
      document.getElementById("main")?.removeAttribute("inert");
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const account = <ButtonLink href={session ? "/app" : "/signup"} size="sm" variant="light" className="max-[379px]:hidden">{session ? "Dashboard" : "Start Free Trial"}</ButtonLink>;
  return (
    <MotionConfig reducedMotion="user">
      <header className="dark sticky top-0 z-50 border-b border-white/10 bg-night/92 text-white backdrop-blur">
        <div className="wrap flex h-16 items-center gap-3 sm:gap-6">
          <Link href="/" aria-label="NEXORA home" onClick={() => setOpenAt(null)}><Logo /></Link>
          <nav aria-label="Main" className="max-md:hidden">
            <ul className="flex gap-1">{nav.map(([h, l]) => <li key={h}><Link href={h} aria-current={path === h ? "page" : undefined} className={cn("rounded-md px-3 py-2 text-sm font-medium transition-colors", path === h ? "bg-white/10 text-white" : "text-fog hover:text-white")}>{l}</Link></li>)}</ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className="px-2 py-2 text-sm font-medium text-fog hover:text-white max-sm:hidden">Login</Link>
            {account}
            <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpenAt(open ? null : path)} className="grid size-10 place-items-center rounded-md border border-white/15 md:hidden">{open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}</button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Mobile" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="dark fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-night px-6 py-6 text-white md:hidden">
            <ul>{[...nav, ["/login", "Login"] as const, ["/signup", "Start Free Trial"] as const, ["/app", "Dashboard"] as const].map(([h, l]) => <li key={h} className="border-b border-white/10"><Link href={h} onClick={() => setOpenAt(null)} className="display block py-4 text-2xl">{l}</Link></li>)}</ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  if (state === "done") return <p role="status" className="rounded-md border border-white/15 p-3 text-sm">Demo only: your address looks valid, but nothing was sent or saved and no emails will arrive.</p>;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setState(emailOk(email) ? "done" : "error"); }}>
      <label htmlFor="news" className="mb-2 block text-sm font-semibold">Product notes (demo)</label>
      <div className="flex gap-2">
        <input id="news" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} aria-invalid={state === "error"} aria-describedby={state === "error" ? "news-err" : undefined} className="field !border-white/20 !bg-white/5 !text-white" />
        <Button type="submit" variant="light">Subscribe</Button>
      </div>
      {state === "error" && <p id="news-err" className="mt-1.5 text-sm text-[#ff9aaa]">Enter a valid email address.</p>}
    </form>
  );
}

function MotionToggle() {
  const client = useClient();
  const on = client && motionAllowed();
  return <button type="button" aria-pressed={on} onClick={() => { const u = new URL(location.href); u.searchParams.set("motion", on ? "off" : "on"); location.assign(u.toString()); }} className="min-h-10 text-left hover:text-white">Animations: {on ? "On" : "Off"}</button>;
}

const columns: [string, [string, string][]][] = [
  ["Product", [["/product#projects", "Projects"], ["/product#tasks", "Tasks"], ["/product#clients", "Clients"], ["/product#analytics", "Analytics"], ["/pricing", "Pricing"]]],
  ["Company", [["/about", "About"], ["/solutions", "Solutions"], ["/contact", "Contact"], ["/privacy", "Privacy"], ["/terms", "Terms"]]],
  ["Resources", [["/resources", "Guides"], ["/resources#shortcuts", "Shortcuts"], ["/pricing#faq", "FAQ"], ["/login", "Login"], ["/app", "Demo dashboard"]]],
];

export function Footer() {
  return (
    <footer className="dark bg-night text-fog">
      <div className="wrap py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo className="text-white" />
            <p className="mt-4 text-sm">One workspace. Complete control. NEXORA is a fictional product built as a demonstration.</p>
            <div className="mt-6 text-white"><Newsletter /></div>
          </div>
          {columns.map(([t, links]) => (
            <nav key={t} aria-label={t}><h2 className="label text-white">{t}</h2><ul className="mt-4 space-y-1">{links.map(([h, l]) => <li key={l}><Link href={h} className="inline-block py-1 text-sm hover:text-white">{l}</Link></li>)}</ul></nav>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm">
          <p>© {new Date().getFullYear()} BURHAN. All rights reserved. Demo product: prices, testimonials and data are fictional.</p>
          <div className="flex flex-wrap items-center gap-5">
            <ul className="flex gap-2">{([[Linkedin, "LinkedIn"], [Twitter, "X"], [Github, "GitHub"]] as const).map(([Icon, n]) => <li key={n}><Link href="/contact#social" aria-label={`${n} (demo: see social note)`} className="grid size-10 place-items-center rounded-md border border-white/15 hover:text-white"><Icon className="size-4" aria-hidden="true" /></Link></li>)}</ul>
            <MotionToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
