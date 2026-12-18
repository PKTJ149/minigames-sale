import type { Metadata } from "next";
import MinigamesPreviewPage from "@/app/(lsm)/(shell)/minigames-preview/page";
import { SaleFrame } from "../sale-frame";

export const metadata: Metadata = { title: "Auto Fast — MC LSM" };

// The Minigames sale page inside the new design (PK, 18-12-2026): the same page as /minigames-preview
export default function NewMinigamesPreviewPage() {
  return (
    <SaleFrame>
      <MinigamesPreviewPage />
    </SaleFrame>
  );
}
