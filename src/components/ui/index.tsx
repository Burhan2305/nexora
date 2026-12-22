"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { cn, initials } from "@/lib/utils";

const variants = {
  primary: "bg-accent text-white hover:bg-[#9a3412]",
  secondary: "border border-[#d8cfdc] bg-white text-ink hover:border-ink",
  ghost: "text-ink hover:bg-ink/6",
  danger: "bg-bad text-white hover:bg-[#931b30]",
  light: "bg-white text-night hover:bg-wash",
  outline: "border border-white/25 text-white hover:border-white hover:bg-white/8",
};
export type Variant = keyof typeof variants;
export const button = (v: Variant = "primary", size: "sm" | "md" | "lg" = "md") =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
    size === "sm" ? "min-h-9 px-3 text-sm" : size === "lg" ? "min-h-12 px-6 text-base" : "min-h-11 px-4 text-sm",
    variants[v],
  );

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg" };
export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(button(variant, size), className)} {...props} />;
}
export function ButtonLink({ href, variant, size, className, children }: { href: string; variant?: Variant; size?: "sm" | "md" | "lg"; className?: string; children: React.ReactNode }) {
  return <Link href={href} className={cn(button(variant, size), className)}>{children}</Link>;
}

const tones: Record<string, string> = {
  "In progress": "bg-wash text-accent", Planning: "bg-orchid/12 text-[#6f2f82]", "On hold": "bg-[#faf2c8] text-warn", Completed: "bg-[#e0f3ea] text-good",
  "To do": "bg-ink/6 text-grey", "In review": "bg-orchid/12 text-[#6f2f82]", Done: "bg-[#e0f3ea] text-good",
  Low: "bg-ink/6 text-grey", Medium: "bg-wash text-accent", High: "bg-[#faf2c8] text-warn", Urgent: "bg-[#fbe3e7] text-bad",
  Active: "bg-[#e0f3ea] text-good", Lead: "bg-wash text-accent", Paused: "bg-[#faf2c8] text-warn",
};
export function Badge({ children, tone, className }: { children: string; tone?: string; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap", tones[tone ?? children] ?? "bg-ink/6 text-grey", className)}>{children}</span>;
}

const hues = ["#c2410c", "#8b3fa0", "#0f766e", "#7a5c00", "#be185d", "#4a3d57"];
export function Avatar({ name, className }: { name: string; className?: string }) {
  const hue = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return (
    <span role="img" aria-label={name} title={name} className={cn("inline-grid size-8 shrink-0 place-items-center rounded-full text-[0.6875rem] font-bold text-white", className)} style={{ background: hue }}>
      {initials(name)}
    </span>
  );
}
export function AvatarStack({ names }: { names: string[] }) {
  if (!names.length) return <span className="text-sm text-grey">Unassigned</span>;
  return (
    <span className="flex -space-x-2">
      {names.slice(0, 4).map((n) => <Avatar key={n} name={n} className="size-7 ring-2 ring-white" />)}
      {names.length > 4 && <span className="inline-grid size-7 place-items-center rounded-full bg-line text-[0.625rem] font-bold ring-2 ring-white">+{names.length - 4}</span>}
    </span>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-accent transition-[width] duration-700 ease-[var(--ease-out)]" style={{ width: `${value}%` }} />
      </div>
      <span className="num w-10 text-right text-xs font-semibold text-grey">{value}%</span>
    </div>
  );
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center border-dashed px-6 py-14 text-center">
      <h2 className="display text-xl">{title}</h2>
      <p className="mt-2 max-w-[44ch] text-sm text-grey">{text}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** Native modal dialog: focus is trapped, Escape closes, focus returns to the opener. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    if (!el.open) el.showModal();
    document.body.classList.add("locked");
    return () => {
      el.close();
      document.body.classList.remove("locked");
      opener?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-xl bg-white text-ink shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <h2 id={id} className="display text-lg">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-md hover:bg-ink/6"><X className="size-5" aria-hidden="true" /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}

export function Confirm({ title, text, action, onConfirm, onClose }: { title: string; text: string; action: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-grey">{text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>{action}</Button>
      </div>
    </Modal>
  );
}

export function Field({ id, label, error, hint, children, className }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error ? <p id={`${id}-err`} className="mt-1 text-sm text-bad">{error}</p> : hint ? <p className="mt-1 text-xs text-grey">{hint}</p> : null}
    </div>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md border border-[#d8cfdc] bg-white p-0.5">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={cn("min-h-9 rounded px-3 text-sm font-semibold transition-colors", v === value ? "bg-ink text-white" : "text-grey hover:text-ink")}>
          {l}
        </button>
      ))}
    </div>
  );
}
