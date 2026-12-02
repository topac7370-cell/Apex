import { prisma } from "@/lib/prisma";
import { ProductForm, type ProductFormData } from "@/components/product-form";

export const metadata = { title: "محصول جدید" };

export default async function NewProductPage() {
  const [categories, servers] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.server.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true } })
  ]);
  const initial: ProductFormData = {
    name: "", slug: "", shortDescription: "", description: "", price: 0, compareAtPrice: null,
    icon: "Crown", color: "#7c3aed", badge: "", type: "RANK", durationDays: 30,
    features: [], commands: [], active: true, featured: false, sortOrder: 0, stock: null,
    categoryId: categories[0]?.id || null, serverId: servers[0]?.id || null
  };
  return <ProductForm initial={initial} categories={categories} servers={servers} />;
}
