import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { DISCOUNT_ROLES } from "@/lib/constants";
import { discountSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const user = await getApiUser(DISCOUNT_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = discountSchema.parse(await request.json());
    const code = body.code.toUpperCase();
    const exists = await prisma.discount.findUnique({ where: { code } });
    if (exists) return NextResponse.json({ error: "این کد قبلاً ساخته شده است" }, { status: 409 });
    const discount = await prisma.discount.create({
      data: {
        ...body,
        code,
        productIds: JSON.stringify(body.productIds),
        startsAt: body.startsAt ? new Date(body.startsAt) : null,
        endsAt: body.endsAt ? new Date(body.endsAt) : null
      }
    });
    await audit({ actorId: user.id, action: "discount.created", entity: "Discount", entityId: discount.id, metadata: { code }, request });
    return NextResponse.json({ discount });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "ساخت کد تخفیف انجام نشد" }, { status: 500 });
  }
}
