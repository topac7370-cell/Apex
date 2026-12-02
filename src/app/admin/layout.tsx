import { requirePageRole } from "@/lib/permissions";
import { ADMIN_ROLES } from "@/lib/constants";
import { AdminShell } from "@/components/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole(ADMIN_ROLES);
  return <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>{children}</AdminShell>;
}
