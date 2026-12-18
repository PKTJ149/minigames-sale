import type { Metadata } from "next";
import { getDashboard } from "@/lib/api/dashboard";
import { NewDashboard } from "./_components/new-dashboard";

export const metadata: Metadata = { title: "Auto Fast — MC LSM" };

// The new design's dashboard, opened by "design ใหม่" in the old design's top bar.
// Original URL: /dashboard on the new back office.
export default async function NewDashboardPage() {
  const data = await getDashboard();
  return <NewDashboard data={data} />;
}
