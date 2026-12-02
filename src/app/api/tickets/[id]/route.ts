import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole, SUPPORT_ROLES } from "@/lib/constants";

const schema = z.object({
  status: z.enum(["OPEN", "PENDING", "CLOSED"]).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]).optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !hasRole(session.user.role, SUPPORT_ROLES)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    const body = schema.parse(await request.json());
    const ticket = await prisma.ticket.update({ where: { id }, data: body });
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "ticket.updated",
        entity: "Ticket",
        entityId: id,
        metadata: JSON.stringify(body)
      }
    });
    return NextResponse.json({ ticket });
  } catch {
    return NextResponse.json({ error: "به‌روزرسانی انجام نشد" }, { status: 400 });
  }
}
