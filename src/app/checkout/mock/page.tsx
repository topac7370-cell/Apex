import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, LockKeyhole, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatToman } from "@/lib/utils";

export const metadata = { title: "درگاه آزمایشی" };

export default async function MockPaymentPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  if (process.env.PAYMENT_MODE === "zarinpal") redirect("/store");
  const user = await requireUser();
  const params = await searchParams;
  const order = params.order ? await prisma.order.findUnique({ where: { id: params.order }, include: { product: true } }) : null;
  if (!order || order.userId !== user.id || order.status !== "PENDING") redirect("/dashboard/orders");

  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-lg overflow-hidden">
        <div className="bg-gradient-to-l from-blue-600 to-cyan-600 p-6 text-white">
          <div className="flex items-center gap-3"><Building2 className="h-8 w-8" /><div><h1 className="font-black">درگاه پرداخت آزمایشی</h1><p className="mt-1 text-xs text-white/75">شبیه‌ساز درگاه — پرداخت واقعی انجام نمی‌شود</p></div></div>
        </div>
        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs leading-6 text-warning">این صفحه فقط برای توسعه و تست است. برای پرداخت واقعی، <code dir="ltr">PAYMENT_MODE=zarinpal</code> و Merchant ID را در env تنظیم کنید.</div>
          <div className="space-y-3 rounded-xl border border-border bg-background/50 p-4 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">فروشگاه</span><span className="font-bold">Apex Store</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">شرح</span><span>{order.product.name} برای {order.playerName}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">شناسه سفارش</span><code dir="ltr" className="text-xs">{order.id}</code></div>
            <div className="flex items-end justify-between border-t border-border pt-3"><span>مبلغ</span><span className="text-xl font-black text-primary">{formatToman(order.amount)}</span></div>
          </div>
          <form action="/api/payments/mock/complete" method="POST">
            <input type="hidden" name="orderId" value={order.id} />
            <Button className="w-full" size="lg"><LockKeyhole className="h-4 w-4" /> پرداخت آزمایشی موفق</Button>
          </form>
          <Link href={`/checkout/result?status=cancelled&order=${order.id}`} className="block text-center text-xs text-muted-foreground hover:text-danger">انصراف و بازگشت</Link>
          <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-success" /> مسیر پرداخت و تحویل مشابه درگاه واقعی است</p>
        </div>
      </Card>
    </div>
  );
}
