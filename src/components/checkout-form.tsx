"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, BadgePercent, Check, CreditCard, Link2, ShieldCheck, ShoppingBag, UserRound, Zap } from "lucide-react";
import { toast } from "sonner";
import { ProductIcon } from "./icons";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label } from "./ui/input";
import { formatToman } from "@/lib/utils";

type CheckoutProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  type: string;
  icon: string;
  color: string;
  shortDescription: string;
  durationDays: number | null;
};

export function CheckoutForm({ product, linkedName, defaultPlayer }: { product: CheckoutProduct; linkedName: string | null; defaultPlayer: string }) {
  const [playerName, setPlayerName] = useState(defaultPlayer);
  const [useLinked, setUseLinked] = useState(Boolean(linkedName));
  const [quantity, setQuantity] = useState(1);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState<{ code: string; discountAmount: number; finalAmount: number } | null>(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [loading, setLoading] = useState(false);

  const subtotal = product.price * (product.type === "RANK" ? 1 : quantity);
  const total = discount?.finalAmount ?? subtotal;

  async function applyDiscount() {
    if (!code.trim()) return;
    setCheckingCode(true);
    try {
      const response = await fetch("/api/discount/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, productSlug: product.slug, quantity })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setDiscount(data);
      toast.success(data.message);
    } catch (error) {
      setDiscount(null);
      toast.error(error instanceof Error ? error.message : "کد تخفیف معتبر نیست");
    } finally {
      setCheckingCode(false);
    }
  }

  async function checkout() {
    if (!useLinked && !/^[A-Za-z0-9_]{3,16}$/.test(playerName)) {
      toast.error("یوزرنیم ماینکرفت را دقیق و انگلیسی وارد کنید");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          playerName: useLinked ? linkedName : playerName,
          quantity,
          discountCode: discount?.code,
          useLinked
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.location.href = data.paymentUrl;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ساخت سفارش انجام نشد");
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <div>
          <Link href="/store" className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"><ArrowLeft className="h-3.5 w-3.5 rotate-180" /> بازگشت به فروشگاه</Link>
          <h1 className="text-3xl font-black">تکمیل خرید</h1>
          <p className="mt-2 text-sm text-muted-foreground">اطلاعات گیرنده را دقیق وارد کن؛ سفارش بعد از پرداخت مستقیم به سرور ارسال می‌شود.</p>
        </div>

        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-bold"><UserRound className="h-5 w-5 text-primary" /> گیرنده سفارش</h2>
          {linkedName && (
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4">
              <input type="checkbox" checked={useLinked} onChange={(e) => setUseLinked(e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary"><Link2 className="h-5 w-5" /></span>
              <span className="flex-1"><span className="block text-sm font-bold">ارسال به اکانت متصل‌شده</span><span dir="ltr" className="mt-0.5 block text-left font-mono text-xs text-primary">{linkedName}</span></span>
              <Badge tone="success">تأیید شده</Badge>
            </label>
          )}
          {!useLinked && (
            <div className="mt-4">
              <Label htmlFor="player">یوزرنیم ماینکرفت گیرنده</Label>
              <Input id="player" dir="ltr" value={playerName} onChange={(e) => setPlayerName(e.target.value)} className="text-left font-mono" placeholder="Steve_2024" maxLength={16} />
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">۳ تا ۱۶ کاراکتر انگلیسی، عدد و underline. برای خرید هدیه هم می‌توانید یوزرنیم گیرنده را وارد کنید.</p>
            </div>
          )}
          {!linkedName && <Link href="/dashboard/link-minecraft" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"><Link2 className="h-3.5 w-3.5" /> اتصال امن اکانت ماینکرفت</Link>}
        </Card>

        {product.type !== "RANK" && (
          <Card className="p-5 sm:p-6">
            <h2 className="font-bold">تعداد</h2>
            <div className="mt-4 flex items-center gap-3">
              <Button variant="outline" size="icon" onClick={() => { setQuantity(Math.max(1, quantity - 1)); setDiscount(null); }}>−</Button>
              <span className="w-12 text-center text-lg font-black">{quantity}</span>
              <Button variant="outline" size="icon" onClick={() => { setQuantity(Math.min(10, quantity + 1)); setDiscount(null); }}>+</Button>
              <span className="text-xs text-muted-foreground">حداکثر ۱۰ عدد در هر سفارش</span>
            </div>
          </Card>
        )}

        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-bold"><BadgePercent className="h-5 w-5 text-primary" /> کد تخفیف</h2>
          <div className="mt-4 flex gap-2">
            <Input dir="ltr" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setDiscount(null); }} className="text-left font-mono uppercase" placeholder="APEX20" />
            <Button variant="secondary" onClick={applyDiscount} loading={checkingCode} disabled={!code.trim()}>اعمال کد</Button>
          </div>
          {discount && <p className="mt-3 flex items-center gap-1.5 text-xs text-success"><Check className="h-4 w-4" /> کد {discount.code} اعمال شد؛ {formatToman(discount.discountAmount)} تخفیف گرفتی.</p>}
        </Card>

        <div className="flex items-start gap-3 rounded-xl border border-border bg-card/40 p-4 text-xs leading-6 text-muted-foreground"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" /> پرداخت در درگاه بانکی انجام می‌شود و اطلاعات کارت شما هرگز در Apex ذخیره نخواهد شد. اگر تحویل خودکار خطا بخورد، سفارش شما در صف می‌ماند و از پنل مدیریت قابل ارسال مجدد است.</div>
      </div>

      <div>
        <Card className="sticky top-24 overflow-hidden">
          <div className="border-b border-border bg-gradient-to-br from-primary/10 to-accent/5 p-5">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-background/50" style={{ color: product.color }}><ProductIcon name={product.icon} className="h-7 w-7" /></span>
              <div><h2 className="font-black">{product.name}</h2><p className="mt-1 text-xs text-muted-foreground">{product.shortDescription}</p></div>
            </div>
          </div>
          <div className="space-y-3 p-5 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>قیمت محصول</span><span>{formatToman(product.price)}</span></div>
            {product.type !== "RANK" && <div className="flex justify-between text-muted-foreground"><span>تعداد</span><span>{quantity} عدد</span></div>}
            {product.durationDays && <div className="flex justify-between text-muted-foreground"><span>مدت اعتبار</span><span>{product.durationDays} روز</span></div>}
            {discount && <div className="flex justify-between text-success"><span>تخفیف</span><span>− {formatToman(discount.discountAmount)}</span></div>}
            <div className="border-t border-dashed border-border pt-4"><div className="flex items-end justify-between"><span className="font-bold">مبلغ نهایی</span><span className="text-xl font-black text-primary">{formatToman(total)}</span></div></div>
            <Button className="mt-3 w-full" size="lg" onClick={checkout} loading={loading}><CreditCard className="h-5 w-5" /> پرداخت و خرید</Button>
            <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-muted-foreground"><Zap className="h-3 w-3 text-warning" /> تحویل خودکار بلافاصله بعد از پرداخت</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
