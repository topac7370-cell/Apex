import Link from "next/link";
import { Headphones, MessageSquareText, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/misc";
import { TicketCreateForm } from "@/components/ticket-forms";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "تیکت‌های پشتیبانی" };
const statusMap: Record<string, { label: string; tone: "warning" | "primary" | "muted" }> = {
  OPEN: { label: "در انتظار پاسخ", tone: "warning" },
  PENDING: { label: "پاسخ داده شده", tone: "primary" },
  CLOSED: { label: "بسته شده", tone: "muted" }
};

export default async function TicketsPage() {
  const user = await requireUser();
  const tickets = await prisma.ticket.findMany({
    where: { userId: user.id },
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">تیکت‌های پشتیبانی</h1><p className="mt-2 text-sm text-muted-foreground">گفت‌گو با ادمین و پیگیری مسائل پرداخت و تحویل.</p></div><TicketCreateForm /></div>
      {tickets.length ? <div className="space-y-3">{tickets.map((ticket) => <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`}><Card className="flex items-center gap-4 p-5 transition hover:border-primary/40"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><MessageSquareText className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-sm font-bold">{ticket.subject}</h2><Badge tone={statusMap[ticket.status]?.tone || "muted"}>{statusMap[ticket.status]?.label || ticket.status}</Badge></div><p className="mt-1.5 truncate text-xs text-muted-foreground">{ticket.messages[0]?.body}</p></div><span className="hidden shrink-0 text-[10px] text-muted-foreground sm:block">{formatDate(ticket.updatedAt)}</span></Card></Link>)}</div> : <EmptyState icon={<Headphones className="h-7 w-7" />} title="تیکتی ثبت نشده" description="اگر ربات پشتیبانی نتواند مشکلت را حل کند، گفت‌گو به‌صورت خودکار به تیکت تبدیل می‌شود. می‌توانی خودت هم تیکت جدید بسازی." action={<TicketCreateForm />} />}
    </div>
  );
}
