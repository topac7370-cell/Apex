import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/security";

const schema = z.object({
  username: z.string().trim().regex(/^[A-Za-z0-9_]{3,16}$/, "یوزرنیم باید ۳ تا ۱۶ کاراکتر انگلیسی، عدد یا _ باشد"),
  serverId: z.string().optional()
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "ابتدا وارد حساب شوید" }, { status: 401 });
  try {
    const body = schema.parse(await request.json());
    const server = body.serverId
      ? await prisma.server.findUnique({ where: { id: body.serverId } })
      : await prisma.server.findFirst({ orderBy: { createdAt: "asc" } });
    if (!server) return NextResponse.json({ error: "هنوز سروری به سایت متصل نشده است" }, { status: 404 });

    const players = await prisma.playerSeen.findMany({ where: { serverId: server.id } });
    const seen = players.find((player) => player.name.toLowerCase() === body.username.toLowerCase());
    if (!seen) {
      return NextResponse.json({
        error: "این یوزرنیم هنوز در سرور دیده نشده است. یک بار با همین یوزرنیم وارد سرور شو و دوباره تلاش کن."
      }, { status: 404 });
    }

    const other = await prisma.user.findFirst({
      where: { minecraftUuid: seen.uuid, id: { not: session.user.id } }
    });
    if (other) return NextResponse.json({ error: "این اکانت ماینکرفت قبلاً به کاربر دیگری متصل شده است" }, { status: 409 });

    await prisma.minecraftLink.updateMany({
      where: { userId: session.user.id, status: "PENDING" },
      data: { status: "CANCELLED" }
    });

    const challenge = await prisma.minecraftLink.create({
      data: {
        userId: session.user.id,
        serverId: server.id,
        username: seen.name,
        code: generateCode(),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }
    });

    return NextResponse.json({
      ok: true,
      code: challenge.code,
      username: challenge.username,
      serverName: server.name,
      expiresAt: challenge.expiresAt,
      command: `/apex verify ${challenge.code}`
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "اطلاعات معتبر نیست" }, { status: 400 });
    }
    return NextResponse.json({ error: "ساخت کد اتصال انجام نشد" }, { status: 500 });
  }
}
