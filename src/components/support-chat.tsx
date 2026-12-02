"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, Sparkles, Ticket, UserRound } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Textarea } from "./ui/input";

type Message = { id: number; from: "bot" | "user"; text: string };

const quick = ["رنک بعد از خرید چه زمانی اعمال می‌شود؟", "چطور اکانت ماینکرفتم را متصل کنم؟", "آی‌پی سرور چیست؟", "پرداخت کردم اما رنک نیامد"];

export function SupportChat() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: "bot", text: "سلام! 👋 من ربات پشتیبانی Apex هستم. سؤالت رو درباره خرید، پرداخت، اتصال اکانت یا سرور بنویس؛ اگر نتونم حلش کنم، به ادمین وصلش می‌کنم." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ticketId, setTicketId] = useState<string>();
  const [requiresAuth, setRequiresAuth] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [messages, loading]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;
    setMessages((current) => [...current, { id: Date.now(), from: "user", text: clean }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, ticketId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessages((current) => [...current, { id: Date.now() + 1, from: "bot", text: data.answer }]);
      if (data.ticketId) setTicketId(data.ticketId);
      if (data.requiresAuth) setRequiresAuth(true);
    } catch {
      setMessages((current) => [...current, { id: Date.now() + 1, from: "bot", text: "الان ارتباط با سرور پشتیبانی برقرار نشد. چند لحظه بعد دوباره تلاش کن." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="flex h-[650px] flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border bg-gradient-to-l from-primary/10 to-transparent p-4">
        <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary"><Bot className="h-6 w-6" /><span className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-card bg-success" /></span>
        <div className="flex-1"><h2 className="text-sm font-bold">ربات پشتیبانی Apex</h2><p className="mt-0.5 text-[10px] text-success">آنلاین · پاسخ‌گویی خودکار ۲۴ ساعته</p></div>
        <Sparkles className="h-5 w-5 text-primary/50" />
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div key={message.id} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex gap-2.5 ${message.from === "user" ? "flex-row-reverse" : ""}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${message.from === "bot" ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>{message.from === "bot" ? <Bot className="h-4 w-4" /> : <UserRound className="h-4 w-4" />}</span>
              <div className={`max-w-[82%] whitespace-pre-line rounded-2xl px-4 py-3 text-xs leading-6 ${message.from === "bot" ? "rounded-tr-sm border border-border bg-background/60" : "rounded-tl-sm bg-primary text-primary-foreground"}`}>{message.text}</div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && <div className="flex gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary"><Bot className="h-4 w-4" /></span><div className="flex items-center gap-1 rounded-2xl rounded-tr-sm border border-border bg-background/60 px-4 py-3"><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:0ms]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:150ms]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:300ms]" /></div></div>}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border p-3 sm:p-4">
        {messages.length <= 2 && <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{quick.map((item) => <button key={item} onClick={() => send(item)} className="shrink-0 rounded-full border border-border bg-background/50 px-3 py-1.5 text-[10px] text-muted-foreground transition hover:border-primary/50 hover:text-primary">{item}</button>)}</div>}
        {ticketId && <Link href={`/dashboard/tickets/${ticketId}`} className="mb-3 flex items-center justify-center gap-2 rounded-lg border border-accent/30 bg-accent/10 p-2.5 text-xs font-bold text-accent"><Ticket className="h-4 w-4" /> تیکت ساخته شد — مشاهده و ادامه گفت‌گو</Link>}
        {requiresAuth && !session?.user && <Link href="/login?callbackUrl=/support" className="mb-3 block rounded-lg border border-warning/30 bg-warning/10 p-2.5 text-center text-xs text-warning">برای انتقال به ادمین، ابتدا وارد حساب شو</Link>}
        <div className="flex items-end gap-2"><Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder="پیامت رو بنویس..." className="min-h-[48px] max-h-32 flex-1 resize-none py-3 text-xs" rows={1} /><Button size="icon" className="h-12 w-12 shrink-0" onClick={() => send(input)} disabled={!input.trim() || loading} aria-label="ارسال"><Send className="h-4 w-4 rotate-180" /></Button></div>
        <p className="mt-2 text-center text-[9px] text-muted-foreground">ربات ممکن است اشتباه کند؛ برای مسائل مالی حتماً شناسه سفارش را در تیکت ارسال کن.</p>
      </div>
    </Card>
  );
}
