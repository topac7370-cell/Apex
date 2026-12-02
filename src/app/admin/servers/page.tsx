import { prisma } from "@/lib/prisma";
import { ServerManager } from "@/components/server-manager";
import { parseJsonArray } from "@/lib/utils";

export const metadata = { title: "سرورها و پلاگین" };
export const dynamic = "force-dynamic";

export default async function AdminServersPage() {
  const servers = await prisma.server.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { players: true, deliveries: true } } } });
  return <ServerManager servers={servers.map((server) => ({ ...server, lastSeenAt: server.lastSeenAt?.toISOString() || null, createdAt: server.createdAt.toISOString(), updatedAt: server.updatedAt.toISOString(), plugins: parseJsonArray(server.plugins) }))} />;
}
