import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticatePlugin, pluginJson } from "@/lib/plugin-auth";

const schema = z.object({
  deliveryId: z.string().optional(),
  commandJobId: z.string().optional(),
  success: z.boolean(),
  error: z.string().max(1000).optional(),
  output: z.string().max(4000).optional()
});

export async function POST(request: Request) {
  const server = await authenticatePlugin(request);
  if (!server) return pluginJson({ error: "unauthorized" }, 401);
  try {
    const body = schema.parse(await request.json());
    if (body.deliveryId) {
      const delivery = await prisma.delivery.findFirst({
        where: { id: body.deliveryId, serverId: server.id },
        include: { order: { include: { deliveries: true } } }
      });
      if (!delivery) return pluginJson({ error: "not_found" }, 404);
      await prisma.delivery.update({
        where: { id: delivery.id },
        data: {
          status: body.success ? "EXECUTED" : "FAILED",
          lastError: body.success ? null : body.error || "خطای نامشخص",
          executedAt: new Date()
        }
      });
      if (body.success) {
        // فقط تحویل‌های این سفارش که واقعاً اجرا شده‌اند (بدون احتساب همین رکورد) بررسی می‌شوند
        const remaining = delivery.order.deliveries.filter(
          (item) => item.id !== delivery.id && item.status !== "EXECUTED"
        );
        if (!remaining.length && delivery.order.status !== "COMPLETED") {
          await prisma.order.update({
            where: { id: delivery.orderId },
            data: { status: "COMPLETED", deliveredAt: new Date() }
          });
          await prisma.auditLog.create({
            data: {
              action: "order.completed",
              entity: "Order",
              entityId: delivery.orderId,
              metadata: JSON.stringify({ serverId: server.id })
            }
          });
        }
      } else {
        await prisma.order.update({ where: { id: delivery.orderId }, data: { status: "FAILED" } });
        await prisma.auditLog.create({
          data: {
            action: "delivery.failed",
            entity: "Order",
            entityId: delivery.orderId,
            metadata: JSON.stringify({ serverId: server.id, deliveryId: delivery.id, error: body.error })
          }
        });
      }
    }
    if (body.commandJobId) {
      const job = await prisma.commandJob.findFirst({ where: { id: body.commandJobId, serverId: server.id } });
      if (!job) return pluginJson({ error: "not_found" }, 404);
      await prisma.commandJob.update({
        where: { id: job.id },
        data: {
          status: body.success ? "EXECUTED" : "FAILED",
          output: (body.output || body.error || (body.success ? "دستور اجرا شد" : "اجرای دستور ناموفق بود")).slice(0, 4000),
          executedAt: new Date()
        }
      });
    }
    return pluginJson({ ok: true });
  } catch {
    return pluginJson({ error: "bad_request" }, 400);
  }
}
