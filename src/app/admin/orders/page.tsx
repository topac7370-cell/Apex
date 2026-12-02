import Link from "next/link";
import { AlertTriangle, CreditCard, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { RetryDeliveryButton } from "@/components/admin-order-actions";
import { DELIVERY_STATUS, ORDER_STATUS } from "@/lib/constants";
import { formatDate, formatToman } from "@/lib/utils";

export const metadata = { title: "سفارش‌ها و تحویل" };
export const dynamic = "force-dynamic";

const filters = ["ALL", "PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"];

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const params = await searchParams;
  const status = params.status && filters.includes(params.status) ? params.status : "ALL";
  const orders = await prisma.order.findMany({
    where: status === "ALL" ? {} : { status },
    include: { user: true, product: true, server: true, deliveries: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return <div className="space-y-5"><div><h1 className="text-2xl font-black">سفارش‌ها و صف تحویل</h1><p className="mt-2 text-sm text-muted-foreground">پرداخت‌ها، دستورهای اجراشده و خطاهای ارتباط با سرور را مدیریت کن.</p></div>
    <div className="flex gap-2 overflow-x-auto pb-1">{filters.map((item) => <Link key={item} href={item === "ALL" ? "/admin/orders" : `/admin/orders?status=${item}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs transition ${status === item ? "border-primary/40 bg-primary/15 text-primary" : "border-border text-muted-foreground hover:bg-white/5"}`}>{item === "ALL" ? "همه" : ORDER_STATUS[item]?.label || item}</Link>)}</div>
    <div className="space-y-4">{orders.map((order) => <Card key={order.id} className="overflow-hidden"><div className="flex flex-col gap-4 p-5 xl:flex-row xl:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{order.product.name}</h2><Badge tone={ORDER_STATUS[order.status]?.tone as "success" || "muted"}>{ORDER_STATUS[order.status]?.label || order.status}</Badge></div><p className="mt-1.5 text-[11px] text-muted-foreground">{order.user.name || "بدون نام"} · <span dir="ltr">{order.user.email}</span> · گیرنده: <code dir="ltr" className="text-primary">{order.playerName}</code></p></div><div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-muted-foreground"><span>{formatDate(order.createdAt)}</span><span>{order.gateway}</span><span>Ref: <b dir="ltr">{order.refId || "—"}</b></span></div><p className="font-black text-primary xl:w-36 xl:text-left">{formatToman(order.amount)}</p></div>
      {order.deliveries.length > 0 && <div className="border-t border-border bg-background/30 p-4"><div className="space-y-2">{order.deliveries.map((delivery) => <div key={delivery.id} className="flex flex-col gap-2 rounded-lg border border-border bg-card/40 p-3 lg:flex-row lg:items-center"><span className={`h-2 w-2 shrink-0 rounded-full ${delivery.status === "EXECUTED" ? "bg-success" : delivery.status === "FAILED" ? "bg-danger" : "bg-warning"}`} /><code dir="ltr" className="min-w-0 flex-1 truncate text-left text-[10px] text-muted-foreground">{delivery.command}</code><div className="flex items-center gap-3"><span className="text-[10px]">{DELIVERY_STATUS[delivery.status]}</span>{delivery.status === "FAILED" && <RetryDeliveryButton id={delivery.id} />}</div>{delivery.lastError && <p className="flex items-center gap-1 text-[9px] text-danger lg:max-w-xs"><AlertTriangle className="h-3 w-3 shrink-0" />{delivery.lastError}</p>}</div>)}</div></div>}
    </Card>)}{!orders.length && <Card className="p-12 text-center text-sm text-muted-foreground"><CreditCard className="mx-auto mb-3 h-8 w-8" /> سفارشی با این وضعیت پیدا نشد.</Card>}</div>
  </div>;
}
