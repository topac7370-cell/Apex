import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { DISCOUNT_ROLES } from "@/lib/constants";
import { discountSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(DISCOUNT_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const body = discountSchema.parse(await request.json());
    const code = body.code.toUpperCase();
    const duplicate = await prisma.discount.findFirst({ where: { code, id: { not: id } } });
    if (duplicate) return NextResponse.json({ error: "این کد قبلاً استفاده شده است" }, { status: 409 });
    const discount = await prisma.discount.update({
      where: { id },
      data: {
        ...body,
        code,
        productIds: JSON.stringify(body.productIds),
        startsAt: body.startsAt ? new Date(body.startsAt) : null,
        endsAt: body.endsAt ? new Date(body.endsAt) : null
      }
    });
    await audit({ actorId: user.id, action: "discount.updated", entity: "Discount", entityId: id, metadata: { code }, request });
    return NextResponse.json({ discount });
  } catch {
    return NextResponse.json({ error: "ویرایش کد تخفیف انجام نشد" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(DISCOUNT_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.discount.delete({ where: { id } });
  await audit({ actorId: user.id, action: "discount.deleted", entity: "Discount", entityId: id, request });
  return NextResponse.json({ ok: true });
}
