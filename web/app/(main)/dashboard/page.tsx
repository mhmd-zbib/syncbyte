import type { Metadata } from "next";
import { DashboardPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your SyncByte learning dashboard.",
};

export default function Dashboard() {
  return <DashboardPage />;
}
