import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole, SUPPORT_ROLES } from "@/lib/constants";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const staff = hasRole(session.user.role, SUPPORT_ROLES);
  const tickets = await prisma.ticket.findMany({
    where: staff ? {} : { userId: session.user.id },
    include: { user: { select: { name: true, email: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
    take: 100
  });
  return NextResponse.json({ tickets });
}

const schema = z.object({
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(5).max(4000),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]).default("NORMAL")
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "ابتدا وارد حساب شوید" }, { status: 401 });
  try {
    const body = schema.parse(await request.json());
    const ticket = await prisma.ticket.create({
      data: {
        userId: session.user.id,
        subject: body.subject,
        priority: body.priority,
        messages: { create: { userId: session.user.id, body: body.message } }
      }
    });
    return NextResponse.json({ ticket });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "ساخت تیکت انجام نشد" }, { status: 500 });
  }
}
