import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { ProfileView } from "@/components/features/auth/profile-view";

export const metadata: Metadata = { title: "Profile — UniBridge AI" };

export default function ProfilePage() {
  return (
    <AppShell>
      <ProfileView />
    </AppShell>
  );
}
