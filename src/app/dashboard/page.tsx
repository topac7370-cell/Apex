import Link from "next/link";
import { ArrowLeft, CheckCircle2, CreditCard, Link2, PackageCheck, ShoppingBag, Sparkles, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ORDER_STATUS } from "@/lib/constants";
import { formatDate, formatToman } from "@/lib/utils";

export const metadata = { title: "داشبورد" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [orders, tickets, totalSpent] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, include: { product: true, deliveries: true }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.ticket.count({ where: { userId: user.id, status: { not: "CLOSED" } } }),
    prisma.order.aggregate({ where: { userId: user.id, status: { in: ["PAID", "PROCESSING", "COMPLETED"] } }, _sum: { amount: true } })
  ]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-l from-primary/15 via-card to-accent/10 p-6 sm:p-7">
        <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div><Badge tone="primary"><Sparkles className="h-3.5 w-3.5" /> داشبورد بازیکن</Badge><h1 className="mt-3 text-2xl font-black">سلام {user.name || "بازیکن"}، خوش اومدی 👋</h1><p className="mt-2 text-sm text-muted-foreground">خریدها، اتصال اکانت و تیکت‌هات رو از اینجا مدیریت کن.</p></div>
          <Link href="/store"><Button><ShoppingBag className="h-4 w-4" /> خرید جدید</Button></Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[{ icon: CreditCard, label: "مجموع خرید", value: formatToman(totalSpent._sum.amount || 0), color: "text-primary" },
          { icon: PackageCheck, label: "تعداد سفارش‌ها", value: `${orders.length} سفارش اخیر`, color: "text-success" },
          { icon: Ticket, label: "تیکت‌های باز", value: `${tickets} تیکت`, color: "text-accent" }].map((stat) => <Card key={stat.label} className="flex items-center gap-4 p-5"><span className={`grid h-11 w-11 place-items-center rounded-xl bg-white/5 ${stat.color}`}><stat.icon className="h-5 w-5" /></span><div><p className="text-xs text-muted-foreground">{stat.label}</p><p className="mt-1 font-black">{stat.value}</p></div></Card>)}
      </div>

      <Card className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${user.minecraftUuid ? "border-success/25" : "border-warning/25"}`}>
        <span className={`grid h-12 w-12 place-items-center rounded-xl ${user.minecraftUuid ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>{user.minecraftUuid ? <CheckCircle2 className="h-6 w-6" /> : <Link2 className="h-6 w-6" />}</span>
        <div className="flex-1"><h3 className="font-bold">{user.minecraftUuid ? "اکانت ماینکرفت متصل است" : "اکانت ماینکرفت را متصل کن"}</h3><p className="mt-1 text-xs leading-6 text-muted-foreground">{user.minecraftUuid ? <>یوزرنیم تأییدشده: <b dir="ltr" className="font-mono text-primary">{user.minecraftName}</b></> : "یوزرنیمت را بررسی کن و با کد داخل بازی، مالکیت اکانت را تأیید کن."}</p></div>
        <Link href="/dashboard/link-minecraft"><Button variant={user.minecraftUuid ? "outline" : "primary"} size="sm">{user.minecraftUuid ? "مدیریت اتصال" : "اتصال اکانت"}<ArrowLeft className="h-4 w-4" /></Button></Link>
      </Card>

      <Card>
        <div className="flex items-center justify-between border-b border-border p-5"><h2 className="font-bold">آخرین سفارش‌ها</h2><Link href="/dashboard/orders" className="text-xs text-primary hover:underline">مشاهده همه</Link></div>
        {orders.length ? <div className="divide-y divide-border">{orders.map((order) => <div key={order.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><div className="flex flex-1 items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><PackageCheck className="h-5 w-5" /></span><div><p className="text-sm font-bold">{order.product.name} <span className="font-normal text-muted-foreground">برای</span> <code dir="ltr" className="text-primary">{order.playerName}</code></p><p className="mt-1 text-[10px] text-muted-foreground">{formatDate(order.createdAt)}</p></div></div><div className="flex items-center justify-between gap-4 sm:justify-end"><span className="text-sm font-bold">{formatToman(order.amount)}</span><Badge tone={ORDER_STATUS[order.status]?.tone as "success" || "muted"}>{ORDER_STATUS[order.status]?.label || order.status}</Badge></div></div>)}</div> : <div className="p-10 text-center text-sm text-muted-foreground">هنوز سفارشی ثبت نکرده‌ای. <Link href="/store" className="text-primary">اولین خریدت رو انجام بده!</Link></div>}
      </Card>
    </div>
  );
}
