import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { answerQuestion } from "@/lib/support-bot";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  message: z.string().trim().min(1).max(2000),
  ticketId: z.string().optional()
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  try {
    const body = schema.parse(await request.json());
    let ticketId = body.ticketId;

    if (ticketId && userId) {
      const ticket = await prisma.ticket.findFirst({ where: { id: ticketId, userId } });
      if (ticket) {
        await prisma.ticketMessage.create({ data: { ticketId, userId, body: body.message } });
        await prisma.ticket.update({ where: { id: ticketId }, data: { status: "OPEN", updatedAt: new Date() } });
        return NextResponse.json({
          answer: "پیامت به تیکت اضافه شد. ادمین از بخش پشتیبانی پاسخ می‌دهد؛ لطفاً همین‌جا یا در داشبورد تیکت‌ها رو دنبال کن.",
          ticketId,
          escalated: true
        });
      }
      ticketId = undefined;
    }

    const reply = await answerQuestion(body.message, userId);
    if (reply.escalate && userId) {
      const ticket = await prisma.ticket.create({
        data: {
          userId,
          subject: body.message.slice(0, 70),
          status: "OPEN",
          messages: {
            create: [
              { userId, body: body.message },
              { body: reply.answer, isBot: true }
            ]
          }
        }
      });
      ticketId = ticket.id;
    }

    return NextResponse.json({
      answer: reply.answer,
      confidence: reply.confidence,
      escalated: Boolean(reply.escalate && userId),
      requiresAuth: Boolean(reply.escalate && !userId),
      ticketId
    });
  } catch {
    return NextResponse.json({ error: "پیام معتبر نیست" }, { status: 400 });
  }
}
