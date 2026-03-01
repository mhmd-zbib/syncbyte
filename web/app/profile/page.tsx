import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your SyncByte profile and account settings.",
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 pt-14">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="mt-2 text-zinc-400">Coming soon.</p>
      </div>
    </div>
  );
}

