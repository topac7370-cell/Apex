import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/api-auth";
import { DEVELOPER_ROLES } from "@/lib/constants";

export async function GET(request: Request) {
  const user = await getApiUser(DEVELOPER_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const serverId = new URL(request.url).searchParams.get("serverId");
  if (!serverId) return NextResponse.json({ error: "serverId required" }, { status: 400 });
  const jobs = await prisma.commandJob.findMany({
    where: { serverId },
    include: { requestedBy: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 40
  });
  return NextResponse.json({ jobs });
}
