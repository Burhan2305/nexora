import type { Metadata } from "next";
import { Login } from "@/components/app/AuthForms";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return <Login />;
}
