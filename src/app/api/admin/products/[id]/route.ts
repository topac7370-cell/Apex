import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(3).max(250),
  description: z.string().trim().min(3).max(5000),
  price: z.number().int().min(0),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  icon: z.string(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  badge: z.string().max(50).nullable().optional(),
  type: z.enum(["RANK", "ITEM", "COIN", "KEY", "OTHER"]),
  durationDays: z.number().int().min(1).max(3650).nullable().optional(),
  features: z.array(z.string()),
  commands: z.array(z.string()),
  active: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.number().int(),
  stock: z.number().int().min(0).nullable().optional(),
  categoryId: z.string().nullable().optional(),
  serverId: z.string().nullable().optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const body = schema.parse(await request.json());
    const duplicate = await prisma.product.findFirst({ where: { slug: body.slug, id: { not: id } } });
    if (duplicate) return NextResponse.json({ error: "این slug قبلاً استفاده شده است" }, { status: 409 });
    const product = await prisma.product.update({
      where: { id },
      data: { ...body, features: JSON.stringify(body.features), commands: JSON.stringify(body.commands) }
    });
    await audit({ actorId: user.id, action: "product.updated", entity: "Product", entityId: id, request });
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: "ویرایش محصول انجام نشد" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  const orders = await prisma.order.count({ where: { productId: id } });
  if (orders) return NextResponse.json({ error: "این محصول سفارش دارد؛ به‌جای حذف، آن را غیرفعال کنید" }, { status: 400 });
  await prisma.product.delete({ where: { id } });
  await audit({ actorId: user.id, action: "product.deleted", entity: "Product", entityId: id, request });
  return NextResponse.json({ ok: true });
}
