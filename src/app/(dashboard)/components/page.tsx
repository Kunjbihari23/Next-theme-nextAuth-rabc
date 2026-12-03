import { requireSession } from "@/lib/auth/dal";
import { ComponentShowcase } from "@/features/showcase/components/component-showcase";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Components" };

export default async function Page() {
  await requireSession();
  return <ComponentShowcase />;
}
