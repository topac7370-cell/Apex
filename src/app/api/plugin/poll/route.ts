import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticatePlugin, pluginJson } from "@/lib/plugin-auth";

const schema = z.object({
  version: z.string().max(80).optional(),
  playerCount: z.number().int().min(0).max(100000).optional(),
  maxPlayers: z.number().int().min(0).max(100000).optional(),
  plugins: z.array(z.string().max(100)).max(500).optional(),
  players: z.array(z.object({
    uuid: z.string().max(50),
    name: z.string().max(30)
  })).max(2000).optional()
});

/** یک دستور تا این تعداد تلاش دوباره ارسال می‌شود (پوشش ری‌استارت وسط تحویل). */
const MAX_ATTEMPTS = 5;
/** اگر پلاگین پیامی را دریافت کرده ولی نتیجه را گزارش نکرده، بعد از این مدت دوباره ارسال می‌شود. */
const STALE_AFTER_MS = 90_000;

export async function POST(request: Request) {
  const server = await authenticatePlugin(request);
  if (!server) return pluginJson({ error: "unauthorized" }, 401);
  try {
    const body = schema.parse(await request.json());
    await prisma.server.update({
      where: { id: server.id },
      data: {
        online: true,
        lastSeenAt: new Date(),
        version: body.version || server.version,
        playerCount: body.playerCount ?? body.players?.length ?? 0,
        maxPlayers: body.maxPlayers ?? server.maxPlayers,
        plugins: JSON.stringify(body.plugins || [])
      }
    });

    if (body.players?.length) {
      for (const player of body.players.slice(0, 500)) {
        await prisma.playerSeen.upsert({
          where: { serverId_uuid: { serverId: server.id, uuid: player.uuid } },
          create: { serverId: server.id, uuid: player.uuid, name: player.name },
          update: { name: player.name, lastSeenAt: new Date() }
        });
      }
    }

    const staleBefore = new Date(Date.now() - STALE_AFTER_MS);

    const deliveries = await prisma.delivery.findMany({
      where: {
        serverId: server.id,
        attempts: { lt: MAX_ATTEMPTS },
        OR: [
          { status: "QUEUED" },
          { status: "SENT", sentAt: { lt: staleBefore } }
        ]
      },
      orderBy: { createdAt: "asc" },
      take: 50
    });
    if (deliveries.length) {
      await prisma.delivery.updateMany({
        where: { id: { in: deliveries.map((item) => item.id) } },
        data: { status: "SENT", sentAt: new Date(), attempts: { increment: 1 } }
      });
    }

    const jobs = await prisma.commandJob.findMany({
      where: {
        serverId: server.id,
        attempts: { lt: MAX_ATTEMPTS },
        OR: [
          { status: "QUEUED" },
          { status: "SENT", sentAt: { lt: staleBefore } }
        ]
      },
      orderBy: { createdAt: "asc" },
      take: 20
    });
    if (jobs.length) {
      await prisma.commandJob.updateMany({
        where: { id: { in: jobs.map((item) => item.id) } },
        data: { status: "SENT", sentAt: new Date(), attempts: { increment: 1 } }
      });
    }

    return pluginJson({
      ok: true,
      serverTime: new Date().toISOString(),
      serverId: server.id,
      serverName: server.name,
      deliveries: deliveries.map((item) => ({ id: item.id, command: item.command })),
      commands: jobs.map((item) => ({ id: item.id, command: item.command }))
    });
  } catch {
    return pluginJson({ error: "bad_request" }, 400);
  }
}
