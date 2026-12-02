import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { MinecraftLinkClient } from "@/components/minecraft-link-client";

export const metadata = { title: "اتصال اکانت ماینکرفت" };

export default async function LinkMinecraftPage() {
  const user = await requireUser();
  const servers = await prisma.server.findMany({ select: { id: true, name: true, online: true }, orderBy: { createdAt: "asc" } });
  return <MinecraftLinkClient linked={user.minecraftUuid ? { name: user.minecraftName!, uuid: user.minecraftUuid, linkedAt: user.minecraftLinkedAt } : null} servers={servers} />;
}
