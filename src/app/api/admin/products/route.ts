import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";
import { slugify } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().max(120).optional(),
  shortDescription: z.string().trim().min(3).max(250),
  description: z.string().trim().min(3).max(5000),
  price: z.number().int().min(0),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  icon: z.string().default("Crown"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#7c3aed"),
  badge: z.string().max(50).nullable().optional(),
  type: z.enum(["RANK", "ITEM", "COIN", "KEY", "OTHER"]).default("RANK"),
  durationDays: z.number().int().min(1).max(3650).nullable().optional(),
  features: z.array(z.string()).default([]),
  commands: z.array(z.string()).default([]),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  stock: z.number().int().min(0).nullable().optional(),
  categoryId: z.string().nullable().optional(),
  serverId: z.string().nullable().optional()
});

export async function POST(request: Request) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = schema.parse(await request.json());
    const slug = slugify(body.slug || body.name);
    const exists = await prisma.product.findUnique({ where: { slug } });
    if (exists) return NextResponse.json({ error: "این slug قبلاً استفاده شده است" }, { status: 409 });
    const product = await prisma.product.create({
      data: {
        ...body,
        slug,
        features: JSON.stringify(body.features),
        commands: JSON.stringify(body.commands)
      }
    });
    await audit({ actorId: user.id, action: "product.created", entity: "Product", entityId: product.id, request });
    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "ساخت محصول انجام نشد" }, { status: 500 });
  }
}
