import Link from "next/link";
import { Download, PackageCheck, RefreshCcw } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/misc";
import { ORDER_STATUS, DELIVERY_STATUS } from "@/lib/constants";
import { formatDate, formatToman } from "@/lib/utils";

export const metadata = { title: "سفارش‌ها و رسیدها" };

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { product: true, deliveries: true, server: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-black">سفارش‌ها و رسیدها</h1><p className="mt-2 text-sm text-muted-foreground">وضعیت پرداخت و تحویل تمام خریدهای شما به‌صورت شفاف نمایش داده می‌شود.</p></div>
      {orders.length ? <div className="space-y-4">{orders.map((order) => (
        <Card key={order.id} className="overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-border bg-card/50 p-5 sm:flex-row sm:items-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><PackageCheck className="h-5 w-5" /></span>
            <div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{order.product.name}</h2><Badge tone={ORDER_STATUS[order.status]?.tone as "success" || "muted"}>{ORDER_STATUS[order.status]?.label || order.status}</Badge></div><p className="mt-1.5 text-xs text-muted-foreground">{formatDate(order.createdAt)} · گیرنده: <code dir="ltr" className="text-primary">{order.playerName}</code></p></div>
            <div className="text-left"><p className="font-black text-primary">{formatToman(order.amount)}</p>{order.discountAmount > 0 && <p className="mt-1 text-[10px] text-success">{formatToman(order.discountAmount)} تخفیف</p>}</div>
          </div>
          <div className="grid gap-4 p-5 text-xs sm:grid-cols-3">
            <div><p className="text-muted-foreground">شناسه سفارش</p><p dir="ltr" className="mt-1 truncate text-left font-mono">{order.id}</p></div>
            <div><p className="text-muted-foreground">کد پیگیری پرداخت</p><p dir="ltr" className="mt-1 text-left font-mono">{order.refId || "—"}</p></div>
            <div><p className="text-muted-foreground">سرور مقصد</p><p className="mt-1">{order.server?.name || "در انتظار تعیین سرور"}</p></div>
          </div>
          {order.deliveries.length > 0 && <div className="border-t border-border bg-background/30 px-5 py-4"><p className="mb-3 text-xs font-bold">وضعیت تحویل</p><div className="space-y-2">{order.deliveries.map((delivery) => <div key={delivery.id} className="flex items-center gap-3 text-[11px]"><span className={`h-2 w-2 rounded-full ${delivery.status === "EXECUTED" ? "bg-success" : delivery.status === "FAILED" ? "bg-danger" : "bg-warning animate-pulseSoft"}`} /><code dir="ltr" className="min-w-0 flex-1 truncate text-left text-muted-foreground">{delivery.command}</code><span>{DELIVERY_STATUS[delivery.status]}</span></div>)}</div></div>}
          <div className="flex flex-wrap gap-2 border-t border-border p-4"><Button variant="outline" size="sm" disabled><Download className="h-3.5 w-3.5" /> دانلود رسید</Button>{order.status === "PENDING" && <Link href={`/checkout?product=${order.product.slug}`}><Button size="sm"><RefreshCcw className="h-3.5 w-3.5" /> پرداخت مجدد</Button></Link>}</div>
        </Card>
      ))}</div> : <EmptyState icon={<PackageCheck className="h-7 w-7" />} title="هنوز سفارشی نداری" description="بعد از اولین خرید، رسید و وضعیت تحویل سفارش اینجا نمایش داده می‌شود." action={<Link href="/store"><Button>رفتن به فروشگاه</Button></Link>} />}
    </div>
  );
}
