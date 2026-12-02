import { requirePageRole } from "@/lib/permissions";
import { DISCOUNT_ROLES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { DiscountManager } from "@/components/discount-manager";
import { parseJsonArray } from "@/lib/utils";

export const metadata = { title: "کدهای تخفیف" };
export const dynamic = "force-dynamic";

export default async function DiscountsPage() {
  await requirePageRole(DISCOUNT_ROLES);
  const [discounts, products] = await Promise.all([
    prisma.discount.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } })
  ]);
  return <DiscountManager products={products} discounts={discounts.map((discount) => ({
    ...discount,
    startsAt: discount.startsAt?.toISOString() || null,
    endsAt: discount.endsAt?.toISOString() || null,
    createdAt: discount.createdAt.toISOString(),
    updatedAt: discount.updatedAt.toISOString(),
    productIds: parseJsonArray(discount.productIds)
  }))} />;
}
