"use client";

import { useSyncExternalStore } from "react";

export type Toast = { id: number; text: string };
let toasts: Toast[] = [];
let n = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const none: Toast[] = [];

export function toast(text: string) {
  const id = ++n;
  toasts = [...toasts.slice(-2), { id, text }];
  emit();
  setTimeout(() => dismiss(id), 4000);
}
export function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}
export const useToasts = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => toasts,
    () => none,
  );
