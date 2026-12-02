import { CheckCircle2, Shield, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { UserRoleSelect } from "@/components/user-role-select";
import { hasRole, OWNER_ROLES, ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "کاربران و نقش‌ها" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const [currentUser, users] = await Promise.all([
    getCurrentUser(),
    prisma.user.findMany({ include: { _count: { select: { orders: true, tickets: true } } }, orderBy: { createdAt: "desc" }, take: 300 })
  ]);
  const canEditRoles = hasRole(currentUser?.role, OWNER_ROLES);

  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">کاربران و نقش‌ها</h1><p className="mt-2 text-sm text-muted-foreground">مشاهده کاربران، اتصال ماینکرفت و مدیریت سطح دسترسی مدیران.</p></div><Badge tone="primary"><Shield className="h-3.5 w-3.5" /> {users.length} کاربر</Badge></div>
    {!canEditRoles && <div className="rounded-xl border border-warning/25 bg-warning/10 p-4 text-xs text-warning">فقط Owner و Founder می‌توانند نقش کاربران را تغییر دهند.</div>}
    <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-right text-xs"><thead className="border-b border-border bg-background/30 text-muted-foreground"><tr className="[&_th]:px-4 [&_th]:py-3 [&_th]:font-medium"><th>کاربر</th><th>اکانت ماینکرفت</th><th>نقش</th><th>سفارش / تیکت</th><th>عضویت</th></tr></thead><tbody className="divide-y divide-border">{users.map((user) => <tr key={user.id} className="hover:bg-white/[.02]"><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></span><div><p className="font-bold">{user.name || "بدون نام"}</p><p dir="ltr" className="mt-0.5 text-left text-[9px] text-muted-foreground">{user.email}</p></div></div></td><td className="px-4 py-3">{user.minecraftName ? <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" /><code dir="ltr" className="text-primary">{user.minecraftName}</code></span> : <span className="text-muted-foreground">متصل نشده</span>}</td><td className="px-4 py-3">{canEditRoles ? <UserRoleSelect userId={user.id} role={user.role} disabled={user.id === currentUser?.id} /> : <Badge tone={user.role === "USER" ? "muted" : "primary"}>{ROLE_LABELS[user.role] || user.role}</Badge>}</td><td className="px-4 py-3 text-muted-foreground">{user._count.orders} سفارش · {user._count.tickets} تیکت</td><td className="px-4 py-3 text-[10px] text-muted-foreground">{formatDate(user.createdAt)}</td></tr>)}</tbody></table></div></Card>
  </div>;
}
