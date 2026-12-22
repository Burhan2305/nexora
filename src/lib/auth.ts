"use client";

import { useSyncExternalStore } from "react";

/**
 * Demo authentication. There is no server: a "session" is a small record in this browser and passwords are
 * checked for shape only, never stored. Swap `auth` for a real provider with the same three methods.
 */
export type Session = { name: string; email: string };
export const DEMO = { email: "demo@nexora.example", password: "nexora-demo" };

const KEY = "nexora-session";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Session | null } = { raw: null, value: null };

function read(): Session | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) cache = { raw, value: raw ? (JSON.parse(raw) as Session) : null };
  } catch {
    return null;
  }
  return cache.value;
}

function write(s: Session | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
};

/** undefined until the browser has been checked; null when signed out. */
export const useSession = () => useSyncExternalStore<Session | null | undefined>(subscribe, read, () => undefined);

export const auth = {
  signIn(email: string, password: string): string | null {
    if (email.trim().toLowerCase() !== DEMO.email || password !== DEMO.password) return "That doesn't match the demo account. Use the demo credentials shown, or create a demo account.";
    write({ name: "Areeb Hassan", email: DEMO.email });
    return null;
  },
  signUp(name: string, email: string) {
    write({ name: name.trim(), email: email.trim() });
  },
  enterDemo() {
    write({ name: "Areeb Hassan", email: DEMO.email });
  },
  signOut() {
    write(null);
  },
};
