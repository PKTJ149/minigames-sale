import type { Metadata } from "next";
import MissionsPreviewPage from "@/app/(lsm)/(shell)/missions-preview/page";
import { SaleFrame } from "../sale-frame";

export const metadata: Metadata = { title: "Auto Fast — MC LSM" };

// The Missions sale page inside the new design (PK, 18-12-2026): the same page as /missions-preview
export default function NewMissionsPreviewPage() {
  return (
    <SaleFrame>
      <MissionsPreviewPage />
    </SaleFrame>
  );
}
