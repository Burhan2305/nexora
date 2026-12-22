"use client";

import { BarChart3, Bell, Building2, Check, ChevronsUpDown, FolderKanban, LayoutDashboard, ListChecks, LogOut, Menu, Plus, Search, Settings, User, Users, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Field, Modal } from "@/components/ui";
import { Logo, Mark } from "@/components/ui/Logo";
import { auth, useSession, type Session } from "@/lib/auth";
import { ago } from "@/lib/dates";
import { actions, useStore, useWorkspace } from "@/lib/store";
import { toast, dismiss, useToasts } from "@/lib/toast";
import type { State, Workspace } from "@/lib/types";
import { cn } from "@/lib/utils";

export const appNav = [
  ["/app", "Dashboard", LayoutDashboard],
  ["/app/projects", "Projects", FolderKanban],
  ["/app/tasks", "Tasks", ListChecks],
  ["/app/clients", "Clients", Building2],
  ["/app/team", "Team", Users],
  ["/app/analytics", "Analytics", BarChart3],
  ["/app/notifications", "Notifications", Bell],
  ["/app/settings", "Settings", Settings],
] as const;

/** A button with a dropdown panel; closes on outside press, Escape and after navigation. */
function Dropdown({ label, trigger, children, className, panel }: { label: string; trigger: React.ReactNode; children: (close: () => void) => React.ReactNode; className?: string; panel?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={className}>{trigger}</button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }} className={cn("absolute z-50 mt-2 overflow-hidden rounded-lg border border-line bg-white py-1 text-ink shadow-xl", panel)}>
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
const item = "flex min-h-10 w-full items-center gap-2.5 px-3 text-left text-sm hover:bg-paper";

function WorkspaceSwitcher({ store, ws }: { store: State; ws: Workspace }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      <Dropdown
        label={`Workspace: ${ws.name}. Switch workspace`}
        className="flex min-h-12 w-full items-center gap-2.5 rounded-lg border border-white/12 px-2.5 text-left text-white hover:bg-white/6"
        panel="inset-x-0"
        trigger={<><span className="grid size-7 shrink-0 place-items-center rounded bg-orchid text-xs font-bold">{ws.name[0].toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{ws.name}</span><span className="block text-xs text-fog">{store.prefs.plan} plan (demo)</span></span><ChevronsUpDown className="size-4 text-fog" aria-hidden="true" /></>}
      >
        {(close) => (
          <>
            {store.workspaces.map((w) => (
              <button key={w.id} type="button" className={item} onClick={() => { actions.switchWorkspace(w.id); close(); toast(`Switched to ${w.name}`); }}>
                <span className="flex-1 truncate">{w.name}</span>{w.id === ws.id && <Check className="size-4 text-accent" aria-label="Current" />}
              </button>
            ))}
            <button type="button" className={cn(item, "border-t border-line font-semibold text-accent")} onClick={() => { close(); setName(""); setError(""); setCreating(true); }}><Plus className="size-4" aria-hidden="true" />New workspace</button>
          </>
        )}
      </Dropdown>
      {creating && (
        <Modal title="New workspace" onClose={() => setCreating(false)}>
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return setError("Give the workspace a name of at least 2 characters."); actions.createWorkspace(name.trim()); setCreating(false); toast("Workspace created"); }}>
            <Field id="ws-name" label="Workspace name" error={error}><input id="ws-name" autoFocus maxLength={40} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(error)} className="field" /></Field>
            <div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setCreating(false)}>Cancel</Button><Button type="submit">Create workspace</Button></div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Sidebar({ store, ws, onNavigate }: { store: State; ws: Workspace; onNavigate?: () => void }) {
  const path = usePathname();
  const unread = ws.notices.filter((n) => !n.read).length;
  return (
    <div className="dark flex h-full flex-col gap-5 overflow-y-auto bg-night p-4 text-white">
      <Link href="/" aria-label="NEXORA website" onClick={onNavigate} className="px-1"><Logo /></Link>
      <WorkspaceSwitcher store={store} ws={ws} />
      <nav aria-label="Application">
        <ul className="space-y-0.5">
          {appNav.map(([href, label, Icon]) => {
            const on = href === "/app" ? path === href : path.startsWith(href);
            return (
              <li key={href}>
                <Link href={href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={cn("relative flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors", on ? "text-white" : "text-fog hover:text-white")}>
                  {on && <motion.span layoutId={onNavigate ? "side-mobile" : "side"} className="absolute inset-0 rounded-md bg-white/10" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <Icon className="relative size-4.5" aria-hidden="true" />
                  <span className="relative flex-1">{label}</span>
                  {href === "/app/notifications" && unread > 0 && <span className="num relative rounded bg-accent px-1.5 text-xs font-bold">{unread}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto rounded-lg border border-white/12 p-3 text-xs text-fog">
        <p className="font-semibold text-white">Demo workspace</p>
        <p className="mt-1">All data is fictional and saved only in this browser.</p>
        <Link href="/app/settings#data" onClick={onNavigate} className="mt-2 inline-block font-semibold text-apricot">Reset demo data</Link>
      </div>
    </div>
  );
}

function GlobalSearch({ ws }: { ws: Workspace }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", away);
    };
  }, []);
  const n = q.trim().toLowerCase();
  const has = (s: string) => s.toLowerCase().includes(n);
  const results = n
    ? [
        ...ws.projects.filter((p) => has(p.name)).map((p) => ({ key: p.id, kind: "Project", title: p.name, href: `/app/projects/${p.id}` })),
        ...ws.tasks.filter((t) => has(t.title)).map((t) => ({ key: t.id, kind: "Task", title: t.title, href: `/app/tasks?task=${t.id}` })),
        ...ws.clients.filter((c) => has(c.company) || has(c.contact)).map((c) => ({ key: c.id, kind: "Client", title: c.company, href: `/app/clients?client=${c.id}` })),
        ...ws.members.filter((m) => has(m.name)).map((m) => ({ key: m.id, kind: "Person", title: m.name, href: `/app/team/${m.id}` })),
      ].slice(0, 8)
    : [];
  const go = (href: string) => {
    setOpen(false);
    setQ("");
    (document.activeElement as HTMLElement | null)?.blur();
    router.push(href);
  };
  return (
    <div ref={box} className="relative min-w-0 flex-1 sm:max-w-md">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grey" aria-hidden="true" />
      <input
        ref={input}
        type="search"
        aria-label="Search the workspace"
        placeholder="Search (Ctrl K)"
        value={q}
        onFocus={() => setOpen(true)}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
          if (e.key === "Enter" && results[0]) go(results[0].href);
        }}
        className="field !min-h-10 !pl-9"
      />
      {open && n && (
        <div className="absolute inset-x-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-xl max-sm:fixed max-sm:inset-x-3 max-sm:top-14">
          {results.length === 0 ? <p className="px-3 py-4 text-sm text-grey">Nothing matches “{q}”.</p> : results.map((r) => (
            <button key={r.kind + r.key} type="button" onClick={() => go(r.href)} className={item}><span className="w-14 shrink-0 text-xs text-grey">{r.kind}</span><span className="truncate">{r.title}</span></button>
          ))}
        </div>
      )}
    </div>
  );
}

function Toasts() {
  const toasts = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed right-3 bottom-3 z-[80] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="pointer-events-auto flex items-center gap-3 rounded-lg bg-night px-4 py-3 text-sm text-white shadow-xl">
            <Check className="size-4 text-apricot" aria-hidden="true" /><span className="flex-1">{t.text}</span>
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="grid size-7 place-items-center"><X className="size-4" aria-hidden="true" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Skeleton() {
  return (
    <div role="status" aria-label="Loading workspace" className="min-h-dvh lg:pl-64">
      <div className="fixed inset-y-0 left-0 hidden w-64 bg-night lg:flex lg:justify-center lg:pt-6"><Mark /></div>
      <div className="space-y-4 p-6">
        <div className="h-10 w-64 animate-pulse rounded bg-ink/8" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="card h-28 animate-pulse" />)}</div>
        <div className="card h-80 animate-pulse" />
      </div>
    </div>
  );
}

function Frame({ children, store, ws, session }: { children: React.ReactNode; store: State; ws: Workspace; session: Session }) {
  const path = usePathname();
  const router = useRouter();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const unread = ws.notices.filter((n) => !n.read);
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("locked");
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", key);
    return () => {
      document.body.classList.remove("locked");
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className={cn("min-h-dvh lg:pl-64", store.prefs.compact && "text-[0.9375rem]")}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block"><Sidebar store={store} ws={ws} /></aside>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <motion.button type="button" aria-label="Close navigation" onClick={() => setOpenAt(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-night/60" />
            <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 380, damping: 40 }} className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
              <Sidebar store={store} ws={ws} onNavigate={() => setOpenAt(null)} />
              <button type="button" autoFocus aria-label="Close navigation" onClick={() => setOpenAt(null)} className="absolute top-3 right-3 grid size-10 place-items-center text-white"><X className="size-5" aria-hidden="true" /></button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white/95 px-3 backdrop-blur sm:gap-3 sm:px-6">
        <button type="button" aria-label="Open navigation" onClick={() => setOpenAt(path)} className="grid size-10 shrink-0 place-items-center rounded-md border border-line lg:hidden"><Menu className="size-5" aria-hidden="true" /></button>
        <GlobalSearch ws={ws} />
        <div className="ml-auto flex items-center gap-1.5">
          <span className="rounded border border-line px-2 py-1 text-xs font-semibold text-grey max-md:hidden">Demo data</span>
          <Dropdown label={`Notifications, ${unread.length} unread`} className="relative grid size-10 place-items-center rounded-md hover:bg-ink/6" panel="right-0 w-[min(22rem,calc(100vw-1.5rem))] max-sm:fixed max-sm:inset-x-3 max-sm:w-auto" trigger={<><Bell className="size-5" aria-hidden="true" />{unread.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-accent ring-2 ring-white" />}</>}>
            {(close) => (
              <>
                <div className="flex items-center justify-between px-3 py-2"><p className="text-sm font-semibold">Notifications</p>{unread.length > 0 && <button type="button" onClick={() => actions.readNotice("all")} className="text-xs font-semibold text-accent">Mark all read</button>}</div>
                {unread.length === 0 && <p className="border-t border-line px-3 py-5 text-sm text-grey">You&apos;re all caught up.</p>}
                {unread.slice(0, 4).map((n) => (
                  <Link key={n.id} href={n.href} onClick={() => { actions.readNotice(n.id); close(); }} className="block border-t border-line px-3 py-2.5 hover:bg-paper">
                    <span className="block text-sm font-semibold">{n.title}</span><span className="block text-sm text-grey">{n.body}</span><span className="text-xs text-grey">{ago(n.at)}</span>
                  </Link>
                ))}
                <Link href="/app/notifications" onClick={close} className="block border-t border-line px-3 py-2.5 text-center text-sm font-semibold text-accent">View all notifications</Link>
              </>
            )}
          </Dropdown>
          <Dropdown label="Account menu" className="grid size-10 place-items-center rounded-full" panel="right-0 w-60" trigger={<Avatar name={session.name} className="size-9" />}>
            {(close) => (
              <>
                <div className="border-b border-line px-3 py-2"><p className="truncate text-sm font-semibold">{session.name}</p><p className="truncate text-xs text-grey">{session.email}</p></div>
                <Link href="/app/profile" onClick={close} className={item}><User className="size-4" aria-hidden="true" />Profile</Link>
                <Link href="/app/settings" onClick={close} className={item}><Settings className="size-4" aria-hidden="true" />Settings</Link>
                <button type="button" className={cn(item, "border-t border-line")} onClick={() => { router.replace("/login?signedout=1"); auth.signOut(); }}><LogOut className="size-4" aria-hidden="true" />Sign out</button>
              </>
            )}
          </Dropdown>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-[90rem] p-4 sm:p-6">
        <motion.div key={`${path}-${ws.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
          {children}
        </motion.div>
      </main>
      <Toasts />
    </div>
  );
}

/** Guards the application: waits for the browser's data, and sends signed-out visitors to the demo login. */
export function Shell({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const store = useStore();
  const ws = useWorkspace();
  const router = useRouter();
  const path = usePathname();
  const had = useRef(false);
  useEffect(() => {
    if (session) had.current = true;
    // Signing out navigates by itself; only redirect visitors who arrived without a session.
    if (session === null && !had.current) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [session, router, path]);
  if (!session || !store || !ws) return <Skeleton />;
  return (
    <MotionConfig reducedMotion="user">
      <Frame store={store} ws={ws} session={session}>{children}</Frame>
    </MotionConfig>
  );
}
