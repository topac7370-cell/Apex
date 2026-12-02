import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  const delivery = await prisma.delivery.findUnique({ where: { id } });
  if (!delivery) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await prisma.$transaction([
    prisma.delivery.update({
      where: { id },
      data: { status: "QUEUED", lastError: null, executedAt: null, attempts: 0, sentAt: null }
    }),
    prisma.order.update({ where: { id: delivery.orderId }, data: { status: "PROCESSING", deliveredAt: null } })
  ]);
  await audit({ actorId: user.id, action: "delivery.retry", entity: "Delivery", entityId: id, request });
  return NextResponse.json({ ok: true });
}
