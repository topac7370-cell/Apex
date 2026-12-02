import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { DEVELOPER_ROLES } from "@/lib/constants";

const schema = z.object({
  serverId: z.string(),
  command: z.string().trim().min(1).max(300).refine((value) => !/[\r\n]/.test(value), "فقط یک دستور در هر بار مجاز است")
});

export async function POST(request: Request) {
  const user = await getApiUser(DEVELOPER_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = schema.parse(await request.json());
    const server = await prisma.server.findUnique({ where: { id: body.serverId } });
    if (!server) return NextResponse.json({ error: "سرور پیدا نشد" }, { status: 404 });
    const job = await prisma.commandJob.create({
      data: {
        serverId: server.id,
        requestedById: user.id,
        command: body.command.replace(/^\/+/, "")
      }
    });
    await audit({ actorId: user.id, action: "server.command_queued", entity: "Server", entityId: server.id, metadata: { command: body.command, jobId: job.id }, request });
    return NextResponse.json({ job });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "ارسال دستور انجام نشد" }, { status: 500 });
  }
}
