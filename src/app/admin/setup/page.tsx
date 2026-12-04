import { prisma } from "@/lib/prisma";
import { ServerSetupGuide } from "@/components/server-setup-guide";
import { requirePageRole } from "@/lib/permissions";
import { ADMIN_ROLES } from "@/lib/constants";

export const metadata = { title: "راه‌اندازی سرور" };
export const dynamic = "force-dynamic";

export default async function SetupPage() {
  await requirePageRole(ADMIN_ROLES);
  const products = await prisma.product.findMany({
    where: { type: "RANK", active: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, name: true, durationDays: true, price: true }
  });
  const servers = await prisma.server.findMany({
    select: { id: true, name: true, tokenPrefix: true, online: true, lastSeenAt: true },
    orderBy: { createdAt: "asc" }
  });

  return (
    <ServerSetupGuide
      ranks={products.map((product) => ({ ...product }))}
      servers={servers.map((server) => ({ ...server, lastSeenAt: server.lastSeenAt?.toISOString() ?? null }))}
    />
  );
}
