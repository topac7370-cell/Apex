import { FileText, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageRole } from "@/lib/permissions";
import { OWNER_ROLES } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "لاگ فعالیت‌ها" };
export const dynamic = "force-dynamic";

export default async function AuditPage() {
  await requirePageRole(OWNER_ROLES);
  const logs = await prisma.auditLog.findMany({ include: { actor: { select: { name: true, email: true, role: true } } }, orderBy: { createdAt: "desc" }, take: 250 });
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">لاگ فعالیت‌ها</h1><p className="mt-2 text-sm text-muted-foreground">ثبت ورود، پرداخت، تغییر نقش، تخفیف، دستورهای سرور و تغییرات مدیریتی.</p></div><Badge tone="primary"><ShieldCheck className="h-3.5 w-3.5" /> {logs.length} رویداد اخیر</Badge></div>
    <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[800px] text-right text-xs"><thead className="border-b border-border bg-background/30 text-muted-foreground"><tr className="[&_th]:px-4 [&_th]:py-3 [&_th]:font-medium"><th>رویداد</th><th>موجودیت</th><th>کاربر</th><th>IP</th><th>جزئیات</th><th>زمان</th></tr></thead><tbody className="divide-y divide-border">{logs.map((log) => <tr key={log.id} className="hover:bg-white/[.02]"><td className="px-4 py-3"><code dir="ltr" className="rounded bg-primary/10 px-2 py-1 text-[10px] text-primary">{log.action}</code></td><td className="px-4 py-3"><p>{log.entity}</p><p dir="ltr" className="mt-0.5 max-w-36 truncate text-left text-[9px] text-muted-foreground">{log.entityId}</p></td><td className="px-4 py-3">{log.actor ? <div><p className="font-bold">{log.actor.name || "بدون نام"}</p><p dir="ltr" className="mt-0.5 text-left text-[9px] text-muted-foreground">{log.actor.email}</p></div> : <span className="text-muted-foreground">سیستم</span>}</td><td className="px-4 py-3"><code dir="ltr" className="text-[9px] text-muted-foreground">{log.ip || "—"}</code></td><td className="max-w-xs truncate px-4 py-3 font-mono text-[9px] text-muted-foreground" dir="ltr">{log.metadata}</td><td className="px-4 py-3 text-[10px] text-muted-foreground">{formatDate(log.createdAt)}</td></tr>)}</tbody></table>{!logs.length && <div className="p-12 text-center text-sm text-muted-foreground"><FileText className="mx-auto mb-3 h-8 w-8" /> رویدادی ثبت نشده است.</div>}</div></Card>
  </div>;
}
