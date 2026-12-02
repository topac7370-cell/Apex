import { requireUser } from "@/lib/permissions";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <DashboardShell user={{ name: user.name, email: user.email, role: user.role, minecraftName: user.minecraftName }}>{children}</DashboardShell>;
}
