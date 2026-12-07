import type { Metadata } from "next";
import { ProfileView } from "@/components/features/auth/profile-view";

export const metadata: Metadata = { title: "Profile — UniBridge AI" };

export default function ProfilePage() {
  return <ProfileView />;
}
