import { ChevronDown, Clock3, Headphones, MessageCircle, ShieldCheck, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SupportChat } from "@/components/support-chat";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FadeIn } from "@/components/motion";

export const metadata = { title: "پشتیبانی" };
export const revalidate = 60;

export default async function SupportPage() {
  const faqs = await prisma.faq.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="container-app py-10 sm:py-14">
      <FadeIn className="text-center"><Badge tone="primary"><Headphones className="h-3.5 w-3.5" /> مرکز پشتیبانی Apex</Badge><h1 className="mt-4 text-3xl font-black sm:text-4xl">چطور می‌تونیم کمک کنیم؟</h1><p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">ربات Apex به‌صورت ۲۴ ساعته پاسخ می‌دهد. اگر سؤالت حل نشد، گفت‌گو به تیکت تبدیل می‌شود تا ادمین واقعی بررسی کند.</p></FadeIn>
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <FadeIn><SupportChat /></FadeIn>
        <div className="space-y-5">
          <Card className="p-5"><h3 className="flex items-center gap-2 font-bold"><Clock3 className="h-5 w-5 text-primary" /> پشتیبانی همیشگی</h3><div className="mt-4 space-y-3 text-xs leading-6 text-muted-foreground"><p className="flex gap-2"><MessageCircle className="mt-1 h-4 w-4 shrink-0 text-primary" /> پاسخ خودکار به سؤالات تکراری، هر ساعت از شبانه‌روز</p><p className="flex gap-2"><Ticket className="mt-1 h-4 w-4 shrink-0 text-accent" /> ثبت تیکت و پاسخ ادمین برای موارد پیچیده</p><p className="flex gap-2"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-success" /> بررسی امن سفارش با شناسه و رسید پرداخت</p></div></Card>
          <Card className="p-5"><h3 className="font-bold">سؤالات متداول</h3><div className="mt-3 divide-y divide-border">{faqs.map((faq) => <details key={faq.id} className="group py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold leading-6">{faq.question}<ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-180" /></summary><p className="pt-2 text-[11px] leading-6 text-muted-foreground">{faq.answer}</p></details>)}</div></Card>
        </div>
      </div>
    </div>
  );
}
