import type { ReactNode } from "react";
import { NewShell } from "@/components/new-design/new-shell";
import { getShellData } from "@/lib/api/shell";

// Every page of the new design: sidebar + header around the content (only /new/dashboard exists)
export default async function NewShellLayout({ children }: { children: ReactNode }) {
  const shell = await getShellData();
  return <NewShell shell={shell}>{children}</NewShell>;
}
