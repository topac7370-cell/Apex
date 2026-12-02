import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole, SUPPORT_ROLES } from "@/lib/constants";

const schema = z.object({ message: z.string().trim().min(1).max(4000) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) return NextResponse.json({ error: "تیکت پیدا نشد" }, { status: 404 });
  const staff = hasRole(session.user.role, SUPPORT_ROLES);
  if (!staff && ticket.userId !== session.user.id) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (ticket.status === "CLOSED" && !staff) return NextResponse.json({ error: "این تیکت بسته شده است" }, { status: 400 });

  try {
    const body = schema.parse(await request.json());
    const message = await prisma.ticketMessage.create({
      data: {
        ticketId: id,
        userId: session.user.id,
        body: body.message,
        isStaff: staff
      }
    });
    await prisma.ticket.update({
      where: { id },
      data: { status: staff ? "PENDING" : "OPEN", updatedAt: new Date() }
    });
    return NextResponse.json({ message });
  } catch {
    return NextResponse.json({ error: "پیام معتبر نیست" }, { status: 400 });
  }
}
