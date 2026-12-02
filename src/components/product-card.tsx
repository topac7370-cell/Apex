import Link from "next/link";
import { ArrowLeft, Check, Clock3, Zap } from "lucide-react";
import type { Product } from "@prisma/client";
import { ProductIcon } from "./icons";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { formatToman, parseJsonArray } from "@/lib/utils";

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const features = parseJsonArray(product.features).slice(0, compact ? 3 : 4);
  return (
    <Card className="rank-shine group relative flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-glow">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-20 transition-opacity group-hover:opacity-30" style={{ background: `radial-gradient(ellipse at top, ${product.color}, transparent 70%)` }} />
      <div className="relative flex items-start justify-between p-5 pb-0">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5 shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" style={{ color: product.color }}>
          <ProductIcon name={product.icon} className="h-7 w-7" />
        </div>
        <div className="flex flex-col items-end gap-2">
          {product.badge && <Badge tone="primary">{product.badge}</Badge>}
          {product.durationDays && <span className="flex items-center gap-1 text-[10px] text-muted-foreground"><Clock3 className="h-3 w-3" /> {product.durationDays} روزه</span>}
        </div>
      </div>
      <div className="relative flex flex-1 flex-col p-5">
        <h3 className="text-xl font-extrabold">{product.name}</h3>
        <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{product.shortDescription}</p>
        <ul className="mt-4 flex-1 space-y-2.5">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-xs leading-5 text-foreground/80">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary/15 text-primary"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              {product.compareAtPrice && <span className="text-xs text-muted-foreground line-through">{formatToman(product.compareAtPrice)}</span>}
              <div className="text-lg font-black text-primary">{formatToman(product.price)}</div>
            </div>
            {product.compareAtPrice && <Badge tone="success">٪{Math.round((1 - product.price / product.compareAtPrice) * 100)} تخفیف</Badge>}
          </div>
          <Link href={`/checkout?product=${product.slug}`} className="mt-4 block">
            <Button className="w-full">خرید و تحویل آنی <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /></Button>
          </Link>
          <p className="mt-2.5 flex items-center justify-center gap-1 text-[10px] text-muted-foreground"><Zap className="h-3 w-3 text-warning" /> ارسال خودکار به سرور بعد از پرداخت</p>
        </div>
      </div>
    </Card>
  );
}
