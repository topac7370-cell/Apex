import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateDiscount } from "@/lib/discounts";
import { requestZarinpalPayment, zarinpalEnabled } from "@/lib/zarinpal";
import { absoluteUrl, getClientIp } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  productSlug: z.string(),
  playerName: z.string().trim().regex(/^[A-Za-z0-9_]{3,16}$/, "یوزرنیم ماینکرفت معتبر نیست"),
  quantity: z.number().int().min(1).max(10).default(1),
  discountCode: z.string().max(40).optional().nullable(),
  useLinked: z.boolean().optional()
});

export async function POST(request: Request) {
  const limited = rateLimit(`checkout:${getClientIp(request)}`, 10, 60);
  if (!limited.success) {
    return NextResponse.json({ error: "تعداد درخواست‌ها زیاد است؛ یک دقیقه بعد دوباره تلاش کن." }, { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } });
  }
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "ابتدا وارد حساب شوید" }, { status: 401 });

  try {
    const body = schema.parse(await request.json());
    const [product, user] = await Promise.all([
      prisma.product.findUnique({ where: { slug: body.productSlug }, include: { server: true } }),
      prisma.user.findUnique({ where: { id: session.user.id } })
    ]);
    if (!product || !product.active) return NextResponse.json({ error: "محصول در دسترس نیست" }, { status: 404 });
    if (!user) return NextResponse.json({ error: "کاربر پیدا نشد" }, { status: 404 });

    const quantity = product.type === "RANK" ? 1 : body.quantity;
    const subtotal = product.price * quantity;
    let discountAmount = 0;
    let discountCode: string | undefined;
    if (body.discountCode?.trim()) {
      const discount = await calculateDiscount({
        code: body.discountCode,
        productId: product.id,
        subtotal,
        userId: user.id
      });
      if (!discount.valid) return NextResponse.json({ error: discount.message }, { status: 400 });
      discountAmount = discount.discountAmount || 0;
      discountCode = discount.code;
    }

    const server = product.server || await prisma.server.findFirst({ orderBy: { createdAt: "asc" } });
    const useLinked = Boolean(body.useLinked && user.minecraftName);
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        productId: product.id,
        serverId: server?.id,
        playerName: useLinked ? user.minecraftName! : body.playerName,
        playerUuid: useLinked ? user.minecraftUuid : null,
        quantity,
        subtotal,
        discountAmount,
        amount: subtotal - discountAmount,
        discountCode,
        gateway: zarinpalEnabled() ? "zarinpal" : "mock",
        status: "PENDING"
      }
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "order.created",
        entity: "Order",
        entityId: order.id,
        ip: getClientIp(request),
        metadata: JSON.stringify({ product: product.slug, amount: order.amount })
      }
    });

    if (!zarinpalEnabled()) {
      return NextResponse.json({
        orderId: order.id,
        paymentUrl: `/checkout/mock?order=${order.id}`,
        mode: "mock"
      });
    }

    try {
      const payment = await requestZarinpalPayment({
        amountToman: order.amount,
        description: `خرید ${product.name} برای ${order.playerName} — سفارش ${order.id}`,
        callbackUrl: absoluteUrl("/api/payments/zarinpal/callback", request),
        email: user.email
      });
      await prisma.order.update({ where: { id: order.id }, data: { authority: payment.authority } });
      return NextResponse.json({ orderId: order.id, paymentUrl: payment.paymentUrl, mode: "zarinpal" });
    } catch (error) {
      await prisma.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
      return NextResponse.json({
        error: error instanceof Error ? error.message : "اتصال به درگاه برقرار نشد"
      }, { status: 502 });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "اطلاعات معتبر نیست" }, { status: 400 });
    }
    return NextResponse.json({ error: "ساخت سفارش انجام نشد" }, { status: 500 });
  }
}
