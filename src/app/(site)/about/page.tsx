import type { Metadata } from "next";
import { TextPage } from "@/components/marketing/Text";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return <TextPage label="About" title="Software that gives time back." text="NEXORA is a fictional company and product, created as a demonstration." sections={[
    { h: "The idea", p: "Small businesses run on scattered tools: a spreadsheet for clients, a chat for tasks, memory for deadlines. NEXORA imagines them as one connected workspace." },
    { h: "How we design", p: "Interfaces should be dense enough to be useful and calm enough to read. Motion explains change and never delays it." },
    { h: "What is real here", p: "The application genuinely creates, edits, filters and saves data in your browser. The company, customers, prices and figures are invented." },
  ]} />;
}
