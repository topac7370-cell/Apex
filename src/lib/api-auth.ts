import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { prisma } from "./prisma";
import { hasRole } from "./constants";
import { getClientIp } from "./utils";

export async function getApiUser(allowed?: readonly string[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return null;
  if (allowed && !hasRole(user.role, allowed)) return null;
  return user;
}

export async function audit(input: {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: unknown;
  request?: Request;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      metadata: JSON.stringify(input.metadata ?? {}),
      ip: input.request ? getClientIp(input.request) : undefined
    }
  }).catch(() => null);
}
