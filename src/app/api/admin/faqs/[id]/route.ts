import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";
import { faqSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const body = faqSchema.parse(await request.json());
    const faq = await prisma.faq.update({ where: { id }, data: { ...body, keywords: JSON.stringify(body.keywords) } });
    await audit({ actorId: user.id, action: "faq.updated", entity: "Faq", entityId: id, request });
    return NextResponse.json({ faq });
  } catch {
    return NextResponse.json({ error: "ویرایش سؤال انجام نشد" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.faq.delete({ where: { id } });
  await audit({ actorId: user.id, action: "faq.deleted", entity: "Faq", entityId: id, request });
  return NextResponse.json({ ok: true });
}
