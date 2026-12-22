import type { Metadata } from "next";
import { TextPage } from "@/components/marketing/Text";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return <TextPage label="Privacy" title="Your data stays in your browser." text="How this demonstration handles what you type." sections={[
    { h: "Storage", p: "Projects, tasks, clients, preferences and your demo session are kept in local storage on your device. NEXORA's demo has no database and sends none of it anywhere." },
    { h: "Passwords", p: "Passwords typed on the demo screens are checked in the page and never saved or transmitted. Please don't reuse a real password." },
    { h: "Removing data", p: "Reset the demo workspace in Settings, sign out, or clear this site's data in your browser." },
    { h: "Third parties", p: "Hosting and font delivery may keep standard technical logs. No analytics or advertising scripts are added by this demo." },
  ]} />;
}
