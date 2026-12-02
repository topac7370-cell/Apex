import Link from "next/link";
import { CheckCircle2, Clock3, LayoutDashboard, ShoppingBag, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatToman } from "@/lib/utils";

export const metadata = { title: "نتیجه پرداخت" };

export default async function PaymentResultPage({ searchParams }: { searchParams: Promise<{ status?: string; order?: string }> }) {
  const params = await searchParams;
  const order = params.order ? await prisma.order.findUnique({ where: { id: params.order }, include: { product: true, deliveries: true } }) : null;
  const success = params.status === "success" && order && ["PAID", "PROCESSING", "COMPLETED"].includes(order.status);
  const cancelled = params.status === "cancelled";

  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-lg p-8 text-center">
        <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${success ? "bg-success/10 text-success" : cancelled ? "bg-warning/10 text-warning" : "bg-danger/10 text-danger"}`}>
          {success ? <CheckCircle2 className="h-10 w-10" /> : cancelled ? <Clock3 className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
        </div>
        <h1 className="mt-6 text-2xl font-black">{success ? "پرداخت با موفقیت انجام شد!" : cancelled ? "پرداخت لغو شد" : "پرداخت تأیید نشد"}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">{success ? "سفارشت ثبت شد و دستورات تحویل به سرور ارسال می‌شود. اگر داخل بازی نباشی، هنگام ورود اعمال خواهد شد." : "مبلغی از حساب شما کسر نشده یا در صورت کسر، طبق فرایند بانکی بازمی‌گردد. می‌توانید دوباره تلاش کنید."}</p>
        {order && <div className="mt-6 space-y-2 rounded-xl border border-border bg-background/50 p-4 text-right text-sm"><div className="flex justify-between"><span className="text-muted-foreground">محصول</span><span className="font-bold">{order.product.name}</span></div><div className="flex justify-between"><span className="text-muted-foreground">گیرنده</span><code dir="ltr">{order.playerName}</code></div><div className="flex justify-between"><span className="text-muted-foreground">مبلغ</span><span>{formatToman(order.amount)}</span></div>{order.refId && <div className="flex justify-between"><span className="text-muted-foreground">کد پیگیری</span><code dir="ltr">{order.refId}</code></div>}</div>}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row"><Link href="/dashboard/orders" className="flex-1"><Button className="w-full"><LayoutDashboard className="h-4 w-4" /> پیگیری سفارش</Button></Link><Link href="/store" className="flex-1"><Button variant="outline" className="w-full"><ShoppingBag className="h-4 w-4" /> بازگشت به فروشگاه</Button></Link></div>
      </Card>
    </div>
  );
}
