import { prisma } from "./prisma";
import { fillCommand, parseJsonArray } from "./utils";
import { generateAuthorityFallback } from "./security";

export async function completeOrder(orderId: string, input: { refId: string; gateway: string }) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { product: true } });
    if (!order) throw new Error("سفارش پیدا نشد");
    if (["PAID", "PROCESSING", "COMPLETED"].includes(order.status)) return order;
    if (order.status !== "PENDING") throw new Error("وضعیت سفارش برای پرداخت قابل تغییر نیست");

    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: {
        status: "PAID",
        refId: input.refId,
        gateway: input.gateway,
        paidAt: new Date()
      }
    });
    if (claimed.count !== 1) return tx.order.findUniqueOrThrow({ where: { id: order.id } });

    if (order.discountCode) {
      await tx.discount.updateMany({
        where: { code: order.discountCode },
        data: { usedCount: { increment: 1 } }
      });
    }

    const commands = parseJsonArray(order.product.commands);
    if (commands.length === 0) {
      await tx.order.update({ where: { id: order.id }, data: { status: "COMPLETED" } });
    } else {
      await tx.delivery.createMany({
        data: commands.map((command) => ({
          orderId: order.id,
          serverId: order.serverId,
          command: fillCommand(command, {
            player: order.playerName,
            uuid: order.playerUuid,
            order: order.id,
            product: order.product.slug,
            quantity: order.quantity,
            // رنک موقت: LuckPerms به فرمت «30d» نیاز دارد
            duration: order.product.durationDays ? `${order.product.durationDays}d` : null,
            expiry: order.product.durationDays
              ? Math.floor(Date.now() / 1000) + order.product.durationDays * 86400
              : null,
            group: order.product.slug
          })
        }))
      });
      await tx.order.update({ where: { id: order.id }, data: { status: "PROCESSING" } });
    }

    await tx.auditLog.create({
      data: {
        actorId: order.userId,
        action: "payment.completed",
        entity: "Order",
        entityId: order.id,
        metadata: JSON.stringify({ gateway: input.gateway, refId: input.refId, amount: order.amount })
      }
    });

    return tx.order.findUniqueOrThrow({ where: { id: order.id } });
  });
}

export async function createPendingAuthority(orderId: string) {
  const authority = generateAuthorityFallback();
  await prisma.order.update({ where: { id: orderId }, data: { authority } });
  return authority;
}
