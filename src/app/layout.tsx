import type { Metadata, Viewport } from "next";
import { Inter, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const display = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

/** Runs before first paint: motion on unless the visitor prefers reduced motion or switched it off. */
const boot = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get('motion');if(q==='on'||q==='off'){localStorage.setItem('nexora-motion',q);var u=new URL(location.href);u.searchParams.delete('motion');history.replaceState(null,'',u.pathname+u.search+u.hash)}var s=localStorage.getItem('nexora-motion');var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(s==='on'||(s!=='off'&&!r))d.classList.add('motion');setTimeout(function(){d.classList.add('reveal-fallback')},4000)}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL("https://nexora.example"),
  title: { default: "NEXORA: One workspace. Complete control.", template: "%s | NEXORA" },
  description: "A demonstration business management platform: projects, tasks, clients, teams and performance in one workspace.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#190e22" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
