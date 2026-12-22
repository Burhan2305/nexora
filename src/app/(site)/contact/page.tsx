import type { Metadata } from "next";
import { TextPage } from "@/components/marketing/Text";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return <TextPage label="Contact" title="This one is a demonstration." text="There is no sales team behind NEXORA, so no contact form pretends to reach one." sections={[
    { h: "Demo contact details", p: "hello@nexora.example and +92 42 0000 0000 are placeholders and cannot receive messages." },
    { id: "social", h: "Social links", p: "NEXORA has no social media accounts. The social icons lead here instead of to pages that don't exist." },
    { h: "Interested in a build like this?", p: "This site is a portfolio concept. Contact the studio that shared it with you." },
  ]} />;
}
