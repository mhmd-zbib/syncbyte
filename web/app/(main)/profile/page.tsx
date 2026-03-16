import type { Metadata } from "next";
import { ProfilePage } from "@/modules/profile";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your SyncByte profile.",
};

export default function Profile() {
  return <ProfilePage />;
}
