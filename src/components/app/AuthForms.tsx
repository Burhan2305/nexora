"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { DEMO, auth } from "@/lib/auth";
import { plans } from "@/lib/plans";
import { actions } from "@/lib/store";
import { emailOk } from "@/lib/utils";

const link = "font-semibold text-accent";

/** Only follow redirects back into the application. */
const target = (next: string | null) => (next && /^\/app(\/|\?|$)/.test(next) ? next : "/app");

function useFields<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const input = (k: keyof T & string, label: string, type: string, autoComplete: string, hint?: string) => (
    <Field id={`au-${k}`} label={label} error={errors[k]} hint={hint}>
      <input id={`au-${k}`} type={type} autoComplete={autoComplete} value={values[k]} onChange={(e) => { setValues({ ...values, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); }} aria-invalid={Boolean(errors[k])} className="field" />
    </Field>
  );
  const check = (found: Partial<Record<keyof T, string>>) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`au-${first}`)?.focus();
    return !first;
  };
  return { values, setValues, input, check, setErrors };
}

export function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const f = useFields({ email: "", password: "" });
  const [problem, setProblem] = useState("");
  const enter = () => router.push(target(params.get("next")));
  return (
    <>
      <h1 className="display text-3xl">Log in</h1>
      <p className="mt-2 text-grey">{params.get("signedout") ? "You've signed out of the demo." : "Welcome back to your workspace."}</p>
      <div className="mt-6 rounded-lg border border-accent/30 bg-wash p-4 text-sm">
        <p className="font-semibold">Demo access</p>
        <p className="mt-1 break-words">Email <code>{DEMO.email}</code><br />Password <code>{DEMO.password}</code></p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => { auth.enterDemo(); enter(); }}>Enter demo dashboard</Button>
          <Button size="sm" variant="secondary" onClick={() => { f.setValues({ ...DEMO }); f.setErrors({}); setProblem(""); }}>Fill credentials</Button>
        </div>
      </div>
      <form noValidate className="mt-6 space-y-4" onSubmit={(e) => {
        e.preventDefault();
        setProblem("");
        if (!f.check({ ...(!emailOk(f.values.email) && { email: "Enter a valid email address." }), ...(!f.values.password && { password: "Enter the password." }) })) return;
        const error = auth.signIn(f.values.email, f.values.password);
        if (error) setProblem(error);
        else enter();
      }}>
        {f.input("email", "Email", "email", "email")}
        {f.input("password", "Password", "password", "current-password")}
        {problem && <p role="alert" className="text-sm text-bad">{problem}</p>}
        <Button type="submit" className="w-full">Log in</Button>
      </form>
      <p className="mt-4 flex flex-wrap justify-between gap-2 text-sm"><Link href="/forgot-password" className={link}>Forgot password?</Link><span>New here? <Link href="/signup" className={link}>Create a demo account</Link></span></p>
    </>
  );
}

export function Signup() {
  const router = useRouter();
  const wanted = useSearchParams().get("plan");
  const plan = plans.find((p) => p.name === wanted);
  const f = useFields({ name: "", email: "", password: "" });
  return (
    <>
      <h1 className="display text-3xl">Start your free trial</h1>
      <p className="mt-2 text-grey">A demo account that lives only in this browser. No card, no email.</p>
      {plan && <p className="mt-4 rounded-md border border-line bg-white p-3 text-sm">Selected plan: <strong>{plan.name}</strong> ({plan.price}{plan.per}, demo). <Link href="/pricing" className={link}>Change</Link></p>}
      <form noValidate className="mt-6 space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const v = f.values;
        if (!f.check({ ...(v.name.trim().length < 3 && { name: "Enter your name." }), ...(!emailOk(v.email) && { email: "Enter a valid email address." }), ...(v.password.length < 8 && { password: "Use at least 8 characters." }) })) return;
        auth.signUp(v.name, v.email);
        if (plan) actions.setPrefs({ plan: plan.name });
        router.push("/app");
      }}>
        {f.input("name", "Full name", "text", "name")}
        {f.input("email", "Work email", "email", "email")}
        {f.input("password", "Password", "password", "new-password", "Checked for length only and never stored. Don't use a real password.")}
        <Button type="submit" className="w-full">Create demo account</Button>
      </form>
      <p className="mt-4 text-sm">Already exploring? <Link href="/login" className={link}>Log in</Link></p>
    </>
  );
}

export function Forgot() {
  const f = useFields({ email: "" });
  const [sent, setSent] = useState(false);
  return (
    <>
      <h1 className="display text-3xl">Reset password</h1>
      {sent ? (
        <div role="status" className="mt-6 rounded-lg border border-line bg-white p-5">
          <p className="font-semibold">Demo only: no email was sent.</p>
          <p className="mt-2 text-sm text-grey">This demonstration has no mail service or password database. Use the demo credentials or the demo access button instead.</p>
        </div>
      ) : (
        <form noValidate className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); if (f.check({ ...(!emailOk(f.values.email) && { email: "Enter a valid email address." }) })) setSent(true); }}>
          {f.input("email", "Email", "email", "email")}
          <Button type="submit" className="w-full">Send reset link (demo)</Button>
        </form>
      )}
      <p className="mt-4 text-sm"><Link href="/login" className={link}>Back to log in</Link></p>
    </>
  );
}
