import type { Metadata } from "next";
import { SettingsPage } from "@/modules/settings";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your SyncByte account settings.",
};

export default function Settings() {
  return <SettingsPage />;
}
