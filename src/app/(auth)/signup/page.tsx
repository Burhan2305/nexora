import type { Metadata } from "next";
import { Signup } from "@/components/app/AuthForms";

export const metadata: Metadata = { title: "Start free trial" };

export default function Page() {
  return <Signup />;
}
