import { requirePageRole } from "@/lib/permissions";
import { DEVELOPER_ROLES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { parseJsonArray } from "@/lib/utils";
import { DeveloperConsole } from "@/components/developer-console";

export const metadata = { title: "پنل دولوپر" };
export const dynamic = "force-dynamic";

export default async function DeveloperPage() {
  await requirePageRole(DEVELOPER_ROLES);
  const servers = await prisma.server.findMany({ orderBy: { createdAt: "asc" } });
  return <DeveloperConsole servers={servers.map((server) => ({ id: server.id, name: server.name, online: server.online, lastSeenAt: server.lastSeenAt?.toISOString() || null, version: server.version, plugins: parseJsonArray(server.plugins), playerCount: server.playerCount, maxPlayers: server.maxPlayers }))} />;
}
