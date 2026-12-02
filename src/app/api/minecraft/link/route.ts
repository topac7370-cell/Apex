import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { minecraftName: true, minecraftUuid: true, minecraftLinkedAt: true }
  });
  return NextResponse.json({ linked: Boolean(user?.minecraftUuid), ...user });
}

export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: { minecraftUuid: null, minecraftName: null, minecraftLinkedAt: null }
    }),
    prisma.minecraftLink.updateMany({
      where: { userId: session.user.id, status: "PENDING" },
      data: { status: "CANCELLED" }
    })
  ]);
  return NextResponse.json({ ok: true });
}
