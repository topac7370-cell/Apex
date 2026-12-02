import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Bot, Headphones, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TicketReply } from "@/components/ticket-forms";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "جزئیات تیکت" };

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const ticket = await prisma.ticket.findFirst({
    where: { id, userId: user.id },
    include: { messages: { include: { user: { select: { name: true, role: true } } }, orderBy: { createdAt: "asc" } } }
  });
  if (!ticket) notFound();

  return (
    <div className="space-y-5">
      <Link href="/dashboard/tickets" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"><ArrowRight className="h-3.5 w-3.5" /> بازگشت به تیکت‌ها</Link>
      <Card className="p-5"><div className="flex flex-wrap items-center gap-3"><h1 className="text-xl font-black">{ticket.subject}</h1><Badge tone={ticket.status === "CLOSED" ? "muted" : ticket.status === "PENDING" ? "primary" : "warning"}>{ticket.status === "CLOSED" ? "بسته شده" : ticket.status === "PENDING" ? "پاسخ داده شده" : "در انتظار پاسخ"}</Badge></div><p className="mt-2 text-[10px] text-muted-foreground">شناسه: {ticket.id} · {formatDate(ticket.createdAt)}</p></Card>
      <Card className="flex min-h-[400px] flex-col"><div className="flex-1 space-y-5 p-5">{ticket.messages.map((message) => {
        const mine = message.userId === user.id;
        return <div key={message.id} className={`flex gap-3 ${mine ? "flex-row-reverse" : ""}`}><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${message.isBot ? "bg-primary/15 text-primary" : message.isStaff ? "bg-accent/15 text-accent" : "bg-secondary text-muted-foreground"}`}>{message.isBot ? <Bot className="h-4 w-4" /> : message.isStaff ? <Headphones className="h-4 w-4" /> : <UserRound className="h-4 w-4" />}</span><div className={`max-w-[82%] ${mine ? "text-left" : ""}`}><div className={`rounded-2xl px-4 py-3 text-xs leading-7 ${mine ? "rounded-tl-sm bg-primary text-primary-foreground" : "rounded-tr-sm border border-border bg-background/60"}`}>{message.body}</div><p className="mt-1.5 text-[9px] text-muted-foreground">{message.isBot ? "ربات Apex" : message.isStaff ? "پشتیبانی Apex" : message.user?.name || "شما"} · {formatDate(message.createdAt)}</p></div></div>;
      })}</div><div className="border-t border-border p-4"><TicketReply ticketId={ticket.id} disabled={ticket.status === "CLOSED"} /></div></Card>
    </div>
  );
}
