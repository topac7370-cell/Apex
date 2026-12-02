import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";
import { generateToken, sha256 } from "@/lib/security";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  host: z.string().trim().max(200).optional(),
  port: z.number().int().min(1).max(65535).default(25565)
});

export async function POST(request: Request) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = schema.parse(await request.json());
    const token = generateToken("apex");
    const server = await prisma.server.create({
      data: {
        name: body.name,
        host: body.host || null,
        port: body.port,
        tokenHash: sha256(token),
        tokenPrefix: token.slice(0, 12)
      }
    });
    await audit({ actorId: user.id, action: "server.created", entity: "Server", entityId: server.id, metadata: { name: server.name }, request });
    return NextResponse.json({ server, token });
  } catch {
    return NextResponse.json({ error: "ساخت سرور انجام نشد" }, { status: 400 });
  }
}
