import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { OWNER_ROLES, ROLES } from "@/lib/constants";

const schema = z.object({ role: z.enum(ROLES) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getApiUser(OWNER_ROLES);
  if (!actor) return NextResponse.json({ error: "فقط Owner/Founder می‌تواند نقش‌ها را تغییر دهد" }, { status: 403 });
  const { id } = await params;
  try {
    const { role } = schema.parse(await request.json());
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: "کاربر پیدا نشد" }, { status: 404 });
    if (target.id === actor.id && role !== actor.role) {
      return NextResponse.json({ error: "نمی‌توانی نقش خودت را تغییر بدهی" }, { status: 400 });
    }
    if (["OWNER", "FOUNDER"].includes(target.role) && !["OWNER", "FOUNDER"].includes(role)) {
      const owners = await prisma.user.count({ where: { role: { in: ["OWNER", "FOUNDER"] } } });
      if (owners <= 1) return NextResponse.json({ error: "آخرین Owner/Founder را نمی‌توان تنزل داد" }, { status: 400 });
    }
    await prisma.user.update({ where: { id }, data: { role } });
    await audit({ actorId: actor.id, action: "user.role_changed", entity: "User", entityId: id, metadata: { from: target.role, to: role }, request });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تغییر نقش انجام نشد" }, { status: 400 });
  }
}
