import type { Metadata } from "next";
import { TextPage } from "@/components/marketing/Text";

export const metadata: Metadata = { title: "Terms" };

export default function Terms() {
  return <TextPage label="Terms" title="Terms for a demo." text="Plain terms for a fictional product." sections={[
    { h: "No service agreement", p: "Using this demonstration creates no account, subscription or contract." },
    { h: "No warranty", p: "Don't rely on it to store important information. Browser data can be cleared at any time." },
    { h: "Fictional content", p: "Names, companies, prices, testimonials and figures are invented." },
  ]} />;
}
