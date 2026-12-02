import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";

/**
 * وضعیت زنده‌ی پل سرور برای پنل مدیریت/دولوپر (polling سبک، بدون رفرش صفحه).
 * هر سرور: آنلاین/آفلاین، تعداد بازیکن، تعداد تحویل‌های در صف و خطاها.
 */
export async function GET() {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const servers = await prisma.server.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      online: true,
      playerCount: true,
      maxPlayers: true,
      lastSeenAt: true,
      version: true
    }
  });

  const [queuedDeliveries, failedDeliveries, queuedCommands, failedCommands] = await Promise.all([
    prisma.delivery.groupBy({ by: ["serverId"], where: { status: { in: ["QUEUED", "SENT"] } }, _count: true }),
    prisma.delivery.count({ where: { status: "FAILED" } }),
    prisma.commandJob.groupBy({ by: ["serverId"], where: { status: { in: ["QUEUED", "SENT"] } }, _count: true }),
    prisma.commandJob.count({ where: { status: "FAILED" } })
  ]);

  const deliveryMap = new Map(queuedDeliveries.map((row) => [row.serverId, row._count]));
  const commandMap = new Map(queuedCommands.map((row) => [row.serverId, row._count]));

  return NextResponse.json(
    {
      servers: servers.map((server) => ({
        ...server,
        lastSeenAt: server.lastSeenAt,
        queuedDeliveries: deliveryMap.get(server.id) ?? 0,
        queuedCommands: commandMap.get(server.id) ?? 0,
        stale: !server.lastSeenAt || Date.now() - new Date(server.lastSeenAt).getTime() > 30_000
      })),
      failedDeliveries,
      failedCommands
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
