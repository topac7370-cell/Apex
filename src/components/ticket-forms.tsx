"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input, Label, Select, Textarea } from "./ui/input";
import { Card } from "./ui/card";

export function TicketCreateForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ subject: "", message: "", priority: "NORMAL" });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ساخت تیکت انجام نشد");
    toast.success("تیکت شما ثبت شد");
    setOpen(false);
    router.push(`/dashboard/tickets/${data.ticket.id}`);
    router.refresh();
  }

  return <>
    <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> تیکت جدید</Button>
    {open && <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}><Card className="w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between"><h2 className="text-lg font-black">ساخت تیکت جدید</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div><form onSubmit={submit} className="mt-5 space-y-4"><div><Label>موضوع</Label><Input required minLength={3} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="مثلاً: مشکل در تحویل سفارش" /></div><div><Label>اولویت</Label><Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option value="LOW">کم</option><option value="NORMAL">معمولی</option><option value="HIGH">زیاد</option></Select></div><div><Label>شرح مشکل</Label><Textarea required minLength={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="جزئیات، یوزرنیم و شناسه سفارش را بنویسید..." /></div><Button className="w-full" loading={loading}><Send className="h-4 w-4" /> ارسال تیکت</Button></form></Card></div>}
  </>;
}

export function TicketReply({ ticketId, disabled }: { ticketId: string; disabled?: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    const response = await fetch(`/api/tickets/${ticketId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ارسال پیام انجام نشد");
    setMessage("");
    router.refresh();
  }
  if (disabled) return <div className="rounded-xl border border-border bg-background/40 p-4 text-center text-xs text-muted-foreground">این تیکت بسته شده است. برای موضوع جدید، تیکت دیگری بسازید.</div>;
  return <form onSubmit={send} className="flex items-end gap-2"><Textarea value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-[52px] flex-1 resize-none text-xs" placeholder="پاسخ خود را بنویسید..." /><Button size="icon" className="h-[52px] w-[52px]" loading={loading}><Send className="h-4 w-4 rotate-180" /></Button></form>;
}
