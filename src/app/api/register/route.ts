import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ کاراکتر باشد").max(50),
  email: z.string().email("ایمیل معتبر نیست"),
  password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد").max(128)
    .regex(/[A-Za-z]/, "رمز عبور باید شامل حرف انگلیسی باشد")
    .regex(/[0-9]/, "رمز عبور باید شامل عدد باشد")
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const email = body.email.toLowerCase().trim();
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return NextResponse.json({ error: "این ایمیل قبلاً ثبت شده است" }, { status: 409 });

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email,
        passwordHash: await bcrypt.hash(body.password, 12),
        role: "USER"
      }
    });
    await prisma.auditLog.create({
      data: { actorId: user.id, action: "auth.register", entity: "User", entityId: user.id, ip: getClientIp(request) }
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "اطلاعات معتبر نیست" }, { status: 400 });
    }
    return NextResponse.json({ error: "ثبت‌نام انجام نشد؛ دوباره تلاش کنید" }, { status: 500 });
  }
}
