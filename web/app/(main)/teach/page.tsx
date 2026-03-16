import type { Metadata } from "next";
import { TeachDashboard } from "@/modules/teach";

export const metadata: Metadata = {
  title: "Instructor Hub",
  description: "Manage your courses and grow your audience on SyncByte.",
};

export default function TeachPage() {
  return <TeachDashboard />;
}
