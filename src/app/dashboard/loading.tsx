import { AppShell } from "@/components/layout/app-shell";
import { StateBlock } from "@/components/layout/state-block";

export default function DashboardLoading() {
  return (
    <AppShell>
      <StateBlock variant="loading" label="Loading your dashboard" />
    </AppShell>
  );
}
