import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { completeOrder } from "@/lib/payments";
import { absoluteUrl } from "@/lib/utils";

export async function POST(request: Request) {
  if (process.env.PAYMENT_MODE === "zarinpal") {
    return NextResponse.json({ error: "درگاه آزمایشی غیرفعال است" }, { status: 403 });
  }
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.redirect(absoluteUrl("/login", request));
  const form = await request.formData();
  const orderId = String(form.get("orderId") || "");
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== session.user.id) {
    return NextResponse.redirect(absoluteUrl("/checkout/result?status=failed", request));
  }
  await completeOrder(order.id, { refId: `MOCK-${Date.now()}`, gateway: "mock" });
  return NextResponse.redirect(absoluteUrl(`/checkout/result?status=success&order=${order.id}`, request), 303);
}
