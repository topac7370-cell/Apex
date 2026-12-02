import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyZarinpalPayment } from "@/lib/zarinpal";
import { completeOrder } from "@/lib/payments";
import { absoluteUrl } from "@/lib/utils";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const authority = url.searchParams.get("Authority") || url.searchParams.get("authority");
  const status = url.searchParams.get("Status") || url.searchParams.get("status");
  if (!authority) return NextResponse.redirect(absoluteUrl("/checkout/result?status=failed"));

  const order = await prisma.order.findUnique({ where: { authority } });
  if (!order) return NextResponse.redirect(absoluteUrl("/checkout/result?status=failed"));

  if (status !== "OK" && status !== "ok") {
    await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "CANCELLED" } });
    return NextResponse.redirect(absoluteUrl(`/checkout/result?status=cancelled&order=${order.id}`));
  }

  try {
    const verification = await verifyZarinpalPayment({ amountToman: order.amount, authority });
    if (!verification.ok) {
      return NextResponse.redirect(absoluteUrl(`/checkout/result?status=failed&order=${order.id}`));
    }
    await completeOrder(order.id, { refId: verification.refId, gateway: "zarinpal" });
    return NextResponse.redirect(absoluteUrl(`/checkout/result?status=success&order=${order.id}`));
  } catch {
    return NextResponse.redirect(absoluteUrl(`/checkout/result?status=failed&order=${order.id}`));
  }
}
