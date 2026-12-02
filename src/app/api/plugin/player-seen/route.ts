import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticatePlugin, pluginJson } from "@/lib/plugin-auth";

const schema = z.object({
  uuid: z.string().min(1).max(50),
  name: z.string().min(1).max(30),
  firstSeenAt: z.string().datetime().optional(),
  lastSeenAt: z.string().datetime().optional()
});

export async function POST(request: Request) {
  const server = await authenticatePlugin(request);
  if (!server) return pluginJson({ error: "unauthorized" }, 401);
  try {
    const body = schema.parse(await request.json());
    await prisma.playerSeen.upsert({
      where: { serverId_uuid: { serverId: server.id, uuid: body.uuid } },
      create: {
        serverId: server.id,
        uuid: body.uuid,
        name: body.name,
        firstSeenAt: body.firstSeenAt ? new Date(body.firstSeenAt) : new Date(),
        lastSeenAt: body.lastSeenAt ? new Date(body.lastSeenAt) : new Date()
      },
      update: {
        name: body.name,
        lastSeenAt: body.lastSeenAt ? new Date(body.lastSeenAt) : new Date()
      }
    });
    return pluginJson({ ok: true });
  } catch {
    return pluginJson({ error: "bad_request" }, 400);
  }
}
