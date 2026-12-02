import Link from "next/link";
import { Crown, Gem, KeyRound, Package, Search, SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";
import { FadeIn } from "@/components/motion";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";

export const revalidate = 30;

const categoryIcons: Record<string, React.ElementType> = { ranks: Crown, items: Gem, keys: KeyRound };

export default async function StorePage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const params = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(params.category ? { category: { slug: params.category } } : {}),
      ...(params.q ? { OR: [{ name: { contains: params.q } }, { shortDescription: { contains: params.q } }] } : {})
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }]
  });

  return (
    <div className="container-app py-10 sm:py-14">
      <FadeIn>
        <Badge tone="primary"><Package className="h-3.5 w-3.5" /> فروشگاه رسمی</Badge>
        <h1 className="mt-4 text-3xl font-black sm:text-4xl">هرچی برای حرفه‌ای شدن لازم داری</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">محصول را انتخاب کن، یوزرنیم دقیق گیرنده را وارد کن و بعد از پرداخت، سفارش به‌صورت خودکار به سرور ارسال می‌شود.</p>
      </FadeIn>

      <div className="mt-8 grid gap-7 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-xl border border-border bg-card/60 p-4 lg:sticky lg:top-24">
          <p className="mb-3 flex items-center gap-2 px-2 text-xs font-bold text-muted-foreground"><SlidersHorizontal className="h-3.5 w-3.5" /> دسته‌بندی</p>
          <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            <Link href="/store" className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition ${!params.category ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-white/5"}`}><span className="flex items-center gap-2"><Package className="h-4 w-4" /> همه محصولات</span></Link>
            {categories.map((category) => {
              const Icon = categoryIcons[category.slug] || Package;
              return <Link key={category.id} href={`/store?category=${category.slug}`} className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition ${params.category === category.slug ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-white/5"}`}><span className="flex items-center gap-2"><Icon className="h-4 w-4" /> {category.name}</span><span className="text-[10px] opacity-60">{category._count.products}</span></Link>;
            })}
          </div>
          <form className="mt-4 border-t border-border pt-4">
            {params.category && <input type="hidden" name="category" value={params.category} />}
            <div className="relative"><Search className="absolute right-3 top-3.5 h-4 w-4 text-muted-foreground" /><Input name="q" defaultValue={params.q} placeholder="جستجوی محصول..." className="pr-9" /></div>
            <Button variant="secondary" className="mt-2 w-full" size="sm">جستجو</Button>
          </form>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground"><span>{products.length} محصول</span>{params.q && <span>نتیجه برای «{params.q}»</span>}</div>
          {products.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => <ProductCard key={product.id} product={product} compact />)}
            </div>
          ) : <EmptyState icon={<Search className="h-7 w-7" />} title="محصولی پیدا نشد" description="عبارت دیگری را جستجو کن یا دسته‌بندی را تغییر بده." action={<Link href="/store"><Button variant="outline">نمایش همه محصولات</Button></Link>} />}
        </div>
      </div>
    </div>
  );
}
