import Link from "next/link";
import { AlertTriangle, ArrowLeft, CreditCard, PackageCheck, Server, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ORDER_STATUS } from "@/lib/constants";
import { formatDate, formatNumber, formatToman } from "@/lib/utils";

export const metadata = { title: "داشبورد مدیریت" };
export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [revenue, orderCount, userCount, playerCount, servers, recentOrders, failedDeliveries, weekOrders] = await Promise.all([
    prisma.order.aggregate({ where: { status: { in: ["PAID", "PROCESSING", "COMPLETED"] } }, _sum: { amount: true } }),
    prisma.order.count(),
    prisma.user.count(),
    prisma.playerSeen.count(),
    prisma.server.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.order.findMany({ include: { user: true, product: true }, orderBy: { createdAt: "desc" }, take: 7 }),
    prisma.delivery.count({ where: { status: "FAILED" } }),
    prisma.order.findMany({ where: { paidAt: { gte: since }, status: { in: ["PAID", "PROCESSING", "COMPLETED"] } }, select: { amount: true, paidAt: true } })
  ]);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return { label: new Intl.DateTimeFormat("fa-IR", { weekday: "short" }).format(date), total: weekOrders.filter((order) => order.paidAt?.toISOString().slice(0, 10) === key).reduce((sum, order) => sum + order.amount, 0) };
  });
  const max = Math.max(...days.map((day) => day.total), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">داشبورد مدیریت</h1><p className="mt-2 text-sm text-muted-foreground">نمای کلی فروش، کاربران، سفارش‌ها و وضعیت اتصال سرور.</p></div><Link href="/store"><Button variant="outline"><ShoppingBag className="h-4 w-4" /> مشاهده فروشگاه</Button></Link></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[{ label: "درآمد کل", value: formatToman(revenue._sum.amount || 0), icon: TrendingUp, color: "text-primary bg-primary/10" },
          { label: "سفارش‌ها", value: formatNumber(orderCount), icon: CreditCard, color: "text-accent bg-accent/10" },
          { label: "کاربران سایت", value: formatNumber(userCount), icon: Users, color: "text-success bg-success/10" },
          { label: "بازیکنان شناسایی‌شده", value: formatNumber(playerCount), icon: PackageCheck, color: "text-warning bg-warning/10" }].map((stat) => <Card key={stat.label} className="flex items-center gap-4 p-5"><span className={`grid h-12 w-12 place-items-center rounded-xl ${stat.color}`}><stat.icon className="h-6 w-6" /></span><div><p className="text-xs text-muted-foreground">{stat.label}</p><p className="mt-1.5 text-lg font-black">{stat.value}</p></div></Card>)}
      </div>

      {failedDeliveries > 0 && <Link href="/admin/orders?status=FAILED" className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger"><AlertTriangle className="h-5 w-5" /><span className="flex-1"><b>{failedDeliveries} تحویل ناموفق</b> نیاز به بررسی و ارسال مجدد دارد.</span><ArrowLeft className="h-4 w-4" /></Link>}

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Card className="p-5"><div className="flex items-center justify-between"><div><h2 className="font-bold">درآمد ۷ روز اخیر</h2><p className="mt-1 text-[10px] text-muted-foreground">فقط سفارش‌های پرداخت‌شده</p></div><Badge tone="success"><TrendingUp className="h-3.5 w-3.5" /> {formatToman(days.reduce((a, b) => a + b.total, 0))}</Badge></div>
          <div className="mt-8 flex h-52 items-end gap-3">{days.map((day, index) => <div key={index} className="flex h-full flex-1 flex-col justify-end gap-2"><div className="group relative flex flex-1 items-end"><div className="w-full rounded-t-lg bg-gradient-to-t from-primary/35 to-primary transition-all hover:brightness-125" style={{ height: `${Math.max(5, day.total / max * 100)}%` }}><span className="absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-1 text-[9px] text-background group-hover:block">{formatToman(day.total)}</span></div></div><span className="text-center text-[9px] text-muted-foreground">{day.label}</span></div>)}</div>
        </Card>
        <Card className="p-5"><h2 className="font-bold">وضعیت سرورها</h2><div className="mt-4 space-y-3">{servers.length ? servers.map((server) => <div key={server.id} className="rounded-xl border border-border bg-background/40 p-4"><div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${server.online && server.lastSeenAt && Date.now() - server.lastSeenAt.getTime() < 120000 ? "bg-success shadow-[0_0_10px_hsl(var(--success))]" : "bg-danger"}`} /><span className="flex-1 text-sm font-bold">{server.name}</span><Server className="h-4 w-4 text-muted-foreground" /></div><div className="mt-3 flex justify-between text-[10px] text-muted-foreground"><span>{server.playerCount} / {server.maxPlayers} بازیکن</span><span>{server.version || "در انتظار پلاگین"}</span></div><p className="mt-2 text-[9px] text-muted-foreground">آخرین ارتباط: {formatDate(server.lastSeenAt)}</p></div>) : <p className="text-xs text-muted-foreground">سروری ثبت نشده است.</p>}</div><Link href="/admin/servers" className="mt-4 block"><Button variant="outline" size="sm" className="w-full">مدیریت سرورها و پلاگین</Button></Link></Card>
      </div>

      <Card><div className="flex items-center justify-between border-b border-border p-5"><h2 className="font-bold">آخرین سفارش‌ها</h2><Link href="/admin/orders" className="text-xs text-primary">مشاهده همه</Link></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-right text-xs"><thead className="border-b border-border text-muted-foreground"><tr className="[&_th]:px-5 [&_th]:py-3 [&_th]:font-medium"><th>کاربر</th><th>محصول / گیرنده</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr></thead><tbody className="divide-y divide-border">{recentOrders.map((order) => <tr key={order.id} className="transition hover:bg-white/[.02]"><td className="px-5 py-3.5"><p className="font-bold">{order.user.name || "بدون نام"}</p><p dir="ltr" className="mt-0.5 text-left text-[9px] text-muted-foreground">{order.user.email}</p></td><td className="px-5 py-3.5"><p>{order.product.name}</p><code dir="ltr" className="text-[10px] text-primary">{order.playerName}</code></td><td className="px-5 py-3.5 font-bold">{formatToman(order.amount)}</td><td className="px-5 py-3.5"><Badge tone={ORDER_STATUS[order.status]?.tone as "success" || "muted"}>{ORDER_STATUS[order.status]?.label || order.status}</Badge></td><td className="px-5 py-3.5 text-muted-foreground">{formatDate(order.createdAt)}</td></tr>)}</tbody></table></div></Card>
    </div>
  );
}
