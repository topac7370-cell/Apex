import Link from "next/link";
import { Edit3, Eye, Package, Plus, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductIcon } from "@/components/icons";
import { DeleteProductButton } from "@/components/admin-product-actions";
import { formatToman } from "@/lib/utils";

export const metadata = { title: "مدیریت محصولات" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ include: { category: true, server: true, _count: { select: { orders: true } } }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">محصولات فروشگاه</h1><p className="mt-2 text-sm text-muted-foreground">قیمت، دستورات تحویل، دسته‌بندی و نمایش محصولات را مدیریت کن.</p></div><Link href="/admin/products/new"><Button><Plus className="h-4 w-4" /> محصول جدید</Button></Link></div>
    <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-right text-xs"><thead className="border-b border-border bg-background/30 text-muted-foreground"><tr className="[&_th]:px-4 [&_th]:py-3 [&_th]:font-medium"><th>محصول</th><th>دسته / نوع</th><th>قیمت</th><th>سرور</th><th>سفارش</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody className="divide-y divide-border">{products.map((product) => <tr key={product.id} className="transition hover:bg-white/[.02]"><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-background/50" style={{ color: product.color }}><ProductIcon name={product.icon} className="h-5 w-5" /></span><div><p className="flex items-center gap-1.5 font-bold">{product.name}{product.featured && <Star className="h-3 w-3 fill-warning text-warning" />}</p><code dir="ltr" className="text-[9px] text-muted-foreground">{product.slug}</code></div></div></td><td className="px-4 py-3"><p>{product.category?.name || "بدون دسته"}</p><p className="mt-1 text-[9px] text-muted-foreground">{product.type}</p></td><td className="px-4 py-3"><p className="font-bold">{formatToman(product.price)}</p>{product.compareAtPrice && <p className="mt-1 text-[9px] text-muted-foreground line-through">{formatToman(product.compareAtPrice)}</p>}</td><td className="px-4 py-3 text-muted-foreground">{product.server?.name || "خودکار"}</td><td className="px-4 py-3">{product._count.orders}</td><td className="px-4 py-3"><Badge tone={product.active ? "success" : "muted"}>{product.active ? "فعال" : "غیرفعال"}</Badge></td><td className="px-4 py-3"><div className="flex gap-1"><Link href={`/store?q=${product.slug}`} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-primary" title="مشاهده"><Eye className="h-3.5 w-3.5" /></Link><Link href={`/admin/products/${product.id}`} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-primary" title="ویرایش"><Edit3 className="h-3.5 w-3.5" /></Link><DeleteProductButton id={product.id} /></div></td></tr>)}</tbody></table>{!products.length && <div className="p-12 text-center text-sm text-muted-foreground"><Package className="mx-auto mb-3 h-8 w-8" /> محصولی وجود ندارد.</div>}</div></Card>
  </div>;
}
