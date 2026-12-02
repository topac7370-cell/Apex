import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm, type ProductFormData } from "@/components/product-form";
import { parseJsonArray } from "@/lib/utils";

export const metadata = { title: "ویرایش محصول" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, servers] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.server.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true } })
  ]);
  if (!product) notFound();
  const initial: ProductFormData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    icon: product.icon,
    color: product.color,
    badge: product.badge,
    type: product.type,
    durationDays: product.durationDays,
    features: parseJsonArray(product.features),
    commands: parseJsonArray(product.commands),
    active: product.active,
    featured: product.featured,
    sortOrder: product.sortOrder,
    stock: product.stock,
    categoryId: product.categoryId,
    serverId: product.serverId
  };
  return <ProductForm initial={initial} categories={categories} servers={servers} />;
}
