import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateDiscount } from "@/lib/discounts";

const schema = z.object({
  code: z.string().min(2).max(40),
  productSlug: z.string(),
  quantity: z.number().int().min(1).max(10).default(1)
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "ابتدا وارد حساب شوید" }, { status: 401 });
  try {
    const body = schema.parse(await request.json());
    const product = await prisma.product.findUnique({ where: { slug: body.productSlug } });
    if (!product || !product.active) return NextResponse.json({ error: "محصول پیدا نشد" }, { status: 404 });
    const quantity = product.type === "RANK" ? 1 : body.quantity;
    const result = await calculateDiscount({
      code: body.code,
      productId: product.id,
      subtotal: product.price * quantity,
      userId: session.user.id
    });
    if (!result.valid) return NextResponse.json({ error: result.message }, { status: 400 });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "درخواست معتبر نیست" }, { status: 400 });
  }
}
