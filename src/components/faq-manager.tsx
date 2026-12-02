"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Bot, Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label, Textarea } from "./ui/input";

type Faq = { id: string; question: string; answer: string; keywords: string[]; active: boolean; sortOrder: number; createdAt: string; updatedAt: string };

export function FaqManager({ faqs }: { faqs: Faq[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ question: "", answer: "", keywordsText: "", active: true, sortOrder: 0 });

  function openNew() { setEditing(null); setForm({ question: "", answer: "", keywordsText: "", active: true, sortOrder: faqs.length + 1 }); setOpen(true); }
  function openEdit(faq: Faq) { setEditing(faq); setForm({ question: faq.question, answer: faq.answer, keywordsText: faq.keywords.join("، "), active: faq.active, sortOrder: faq.sortOrder }); setOpen(true); }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const payload = { question: form.question, answer: form.answer, keywords: form.keywordsText.split(/[،,]/).map((x) => x.trim()).filter(Boolean), active: form.active, sortOrder: Number(form.sortOrder) };
    const response = await fetch(editing ? `/api/admin/faqs/${editing.id}` : "/api/admin/faqs", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ذخیره انجام نشد");
    toast.success(editing ? "سؤال ویرایش شد" : "سؤال به دانش ربات اضافه شد");
    setOpen(false);
    router.refresh();
  }

  async function remove(id: string) { if (!confirm("این سؤال حذف شود؟")) return; const response = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" }); if (!response.ok) return toast.error("حذف انجام نشد"); toast.success("سؤال حذف شد"); router.refresh(); }

  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><button onClick={() => router.push("/admin/support")} className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"><ArrowRight className="h-3.5 w-3.5" /> بازگشت</button><h1 className="text-2xl font-black">دانش ربات پشتیبانی</h1><p className="mt-2 text-sm text-muted-foreground">سؤال، پاسخ و کلمات کلیدی را اضافه کن؛ ربات بر اساس این داده‌ها جواب می‌دهد.</p></div><Button onClick={openNew}><Plus className="h-4 w-4" /> سؤال جدید</Button></div>
    <div className="grid gap-4 md:grid-cols-2">{faqs.map((faq) => <Card key={faq.id} className="flex flex-col p-5"><div className="flex items-start justify-between gap-3"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Bot className="h-5 w-5" /></span><div><h2 className="text-sm font-bold leading-6">{faq.question}</h2><Badge className="mt-2" tone={faq.active ? "success" : "muted"}>{faq.active ? "فعال" : "غیرفعال"}</Badge></div></div><span className="text-[10px] text-muted-foreground">#{faq.sortOrder}</span></div><p className="mt-4 flex-1 whitespace-pre-line text-xs leading-6 text-muted-foreground">{faq.answer}</p><div className="mt-4 flex flex-wrap gap-1.5">{faq.keywords.map((keyword) => <Badge key={keyword} tone="muted">{keyword}</Badge>)}</div><div className="mt-4 flex gap-2 border-t border-border pt-4"><Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(faq)}><Edit3 className="h-3.5 w-3.5" /> ویرایش</Button><Button variant="danger" size="sm" onClick={() => remove(faq.id)}><Trash2 className="h-3.5 w-3.5" /></Button></div></Card>)}</div>
    {open && <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}><Card className="my-8 w-full max-w-xl p-6" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between"><h2 className="text-lg font-black">{editing ? "ویرایش سؤال" : "سؤال جدید برای ربات"}</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div><form onSubmit={save} className="mt-5 space-y-4"><div><Label>سؤال</Label><Input required value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="مثلاً: چطور رنک بخرم؟" /></div><div><Label>پاسخ ربات</Label><Textarea required value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="min-h-36" /></div><div><Label>کلمات کلیدی (با ویرگول جدا کن)</Label><Textarea value={form.keywordsText} onChange={(e) => setForm({ ...form, keywordsText: e.target.value })} className="min-h-20" placeholder="خرید رنک، پرداخت، تحویل" /></div><div className="grid grid-cols-2 gap-4"><div><Label>ترتیب</Label><Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} /></div><label className="flex items-end gap-2 pb-3 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-[hsl(var(--primary))]" /> فعال باشد</label></div><Button className="w-full" loading={loading}><Save className="h-4 w-4" /> ذخیره</Button></form></Card></div>}
  </div>;
}
