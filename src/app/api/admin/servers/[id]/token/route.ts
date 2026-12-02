import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";
import { generateToken, sha256 } from "@/lib/security";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  const token = generateToken("apex");
  await prisma.server.update({ where: { id }, data: { tokenHash: sha256(token), tokenPrefix: token.slice(0, 12), online: false } });
  await audit({ actorId: user.id, action: "server.token_rotated", entity: "Server", entityId: id, request });
  return NextResponse.json({ token });
}
