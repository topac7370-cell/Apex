import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";
import { faqSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = faqSchema.parse(await request.json());
    const faq = await prisma.faq.create({ data: { ...body, keywords: JSON.stringify(body.keywords) } });
    await audit({ actorId: user.id, action: "faq.created", entity: "Faq", entityId: faq.id, request });
    return NextResponse.json({ faq });
  } catch {
    return NextResponse.json({ error: "ذخیره سؤال انجام نشد" }, { status: 400 });
  }
}
