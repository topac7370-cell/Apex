import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticatePlugin, pluginJson } from "@/lib/plugin-auth";

const schema = z.object({
  username: z.string().min(3).max(16),
  uuid: z.string().min(1).max(50),
  code: z.string().regex(/^\d{6}$/)
});

export async function POST(request: Request) {
  const server = await authenticatePlugin(request);
  if (!server) return pluginJson({ error: "unauthorized" }, 401);
  try {
    const body = schema.parse(await request.json());
    const candidates = await prisma.minecraftLink.findMany({
      where: { serverId: server.id, code: body.code, status: "PENDING", expiresAt: { gt: new Date() } },
      include: { user: true },
      take: 10
    });
    const challenge = candidates.find((item) => item.username.toLowerCase() === body.username.toLowerCase());
    if (!challenge) {
      return pluginJson({ ok: false, message: "کد نامعتبر یا منقضی شده است. از داشبورد کد جدید بگیر." }, 404);
    }

    const other = await prisma.user.findFirst({
      where: { minecraftUuid: body.uuid, id: { not: challenge.userId } }
    });
    if (other) return pluginJson({ ok: false, message: "این اکانت ماینکرفت قبلاً به کاربر دیگری متصل شده است." }, 409);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: challenge.userId },
        data: {
          minecraftUuid: body.uuid,
          minecraftName: body.username,
          minecraftLinkedAt: new Date()
        }
      }),
      prisma.minecraftLink.update({
        where: { id: challenge.id },
        data: { status: "VERIFIED", verifiedAt: new Date() }
      }),
      prisma.minecraftLink.updateMany({
        where: { userId: challenge.userId, status: "PENDING", id: { not: challenge.id } },
        data: { status: "CANCELLED" }
      }),
      prisma.playerSeen.upsert({
        where: { serverId_uuid: { serverId: server.id, uuid: body.uuid } },
        create: { serverId: server.id, uuid: body.uuid, name: body.username },
        update: { name: body.username, lastSeenAt: new Date() }
      }),
      prisma.auditLog.create({
        data: {
          actorId: challenge.userId,
          action: "minecraft.linked",
          entity: "User",
          entityId: challenge.userId,
          metadata: JSON.stringify({ username: body.username, uuid: body.uuid, serverId: server.id })
        }
      })
    ]);

    return pluginJson({ ok: true, message: `اکانت ${body.username} با موفقیت به داشبورد متصل شد.` });
  } catch {
    return pluginJson({ ok: false, message: "درخواست معتبر نیست" }, 400);
  }
}
