import Link from "next/link";
import { Bot, MessageSquareText, Settings2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "پشتیبانی و ربات" };
export const dynamic = "force-dynamic";
const statuses: Record<string, { label: string; tone: "warning" | "primary" | "muted" }> = { OPEN: { label: "باز", tone: "warning" }, PENDING: { label: "پاسخ داده شده", tone: "primary" }, CLOSED: { label: "بسته", tone: "muted" } };

export default async function AdminSupportPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const params = await searchParams;
  const status = params.status || "ALL";
  const [tickets, faqCount] = await Promise.all([
    prisma.ticket.findMany({ where: status === "ALL" ? {} : { status }, include: { user: true, messages: { orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { updatedAt: "desc" }, take: 100 }),
    prisma.faq.count({ where: { active: true } })
  ]);
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">پشتیبانی و ربات</h1><p className="mt-2 text-sm text-muted-foreground">تیکت‌های ارجاع‌شده توسط ربات را پاسخ بده و دانش ربات را مدیریت کن.</p></div><Link href="/admin/support/faq"><Button variant="outline"><Settings2 className="h-4 w-4" /> مدیریت دانش ربات ({faqCount})</Button></Link></div>
    <div className="grid gap-4 sm:grid-cols-3"><Card className="flex items-center gap-3 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-warning/10 text-warning"><MessageSquareText className="h-5 w-5" /></span><div><p className="text-[10px] text-muted-foreground">تیکت‌های باز</p><p className="font-black">{tickets.filter((t) => t.status === "OPEN").length}</p></div></Card><Card className="flex items-center gap-3 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Bot className="h-5 w-5" /></span><div><p className="text-[10px] text-muted-foreground">دانش فعال ربات</p><p className="font-black">{faqCount} سؤال</p></div></Card><Card className="flex items-center gap-3 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-success/10 text-success"><MessageSquareText className="h-5 w-5" /></span><div><p className="text-[10px] text-muted-foreground">همه تیکت‌ها</p><p className="font-black">{tickets.length}</p></div></Card></div>
    <div className="flex gap-2 overflow-x-auto">{["ALL", "OPEN", "PENDING", "CLOSED"].map((item) => <Link key={item} href={item === "ALL" ? "/admin/support" : `/admin/support?status=${item}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs ${status === item ? "border-primary/40 bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}>{item === "ALL" ? "همه" : statuses[item]?.label}</Link>)}</div>
    <div className="space-y-3">{tickets.map((ticket) => <Link key={ticket.id} href={`/admin/support/${ticket.id}`}><Card className="flex items-center gap-4 p-5 transition hover:border-primary/40"><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${ticket.status === "OPEN" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}><MessageSquareText className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold">{ticket.subject}</h2><Badge tone={statuses[ticket.status]?.tone || "muted"}>{statuses[ticket.status]?.label}</Badge>{ticket.priority === "HIGH" && <Badge tone="danger">فوری</Badge>}</div><p className="mt-1.5 truncate text-xs text-muted-foreground">{ticket.user.name || ticket.user.email}: {ticket.messages[0]?.body}</p></div><span className="hidden shrink-0 text-[10px] text-muted-foreground sm:block">{formatDate(ticket.updatedAt)}</span></Card></Link>)}{!tickets.length && <Card className="p-12 text-center text-sm text-muted-foreground">تیکتی پیدا نشد.</Card>}</div>
  </div>;
}
