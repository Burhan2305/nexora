"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useMotion } from "@/lib/motion";

/**
 * Marketing motion layer. data-hero-title rises line by line, data-hero fades up, data-tilt lays the product
 * flat as you scroll, data-reveal animates on entry, data-drift moves a little against the scroll.
 */
export function PageMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useMotion(root, () => {
    const q = gsap.utils.toArray<HTMLElement>;
    q("[data-hero-title]").forEach((el) => {
      gsap.set(el, { visibility: "visible" });
      SplitText.create(el, { type: "lines", mask: "lines", linesClass: "pb-[0.12em] -mb-[0.12em]", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.05, stagger: 0.12, ease: "power4.out" }) });
    });
    const hero = q("[data-hero]:not([data-hero-title])");
    if (hero.length) gsap.fromTo(hero, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, stagger: 0.12, delay: 0.3 });
    q("[data-tilt]").forEach((el) => gsap.fromTo(el, { rotateX: 16, scale: 0.95, transformPerspective: 1400, transformOrigin: "50% 0%" }, { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 88%", end: "top 22%", scrub: 0.5 } }));
    const items = q("[data-reveal]");
    gsap.set(items, { autoAlpha: 0, y: 26 });
    ScrollTrigger.batch(items, { start: "top 93%", once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.08 }) });
    q("[data-drift]").forEach((el) => gsap.fromTo(el, { y: 36 }, { y: -36, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [path]);
  return <div ref={root} key={path}>{children}</div>;
}
