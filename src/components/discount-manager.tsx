"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgePercent, Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label, Select } from "./ui/input";
import { formatDate, formatNumber, formatToman } from "@/lib/utils";

type Discount = {
  id: string;
  code: string;
  type: string;
  value: number;
  maxDiscount: number | null;
  minAmount: number;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number;
  productIds: string[];
  active: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
};

const empty = {
  code: "", type: "PERCENT", value: 10, maxDiscount: null as number | null,
  minAmount: 0, usageLimit: null as number | null, perUserLimit: 1,
  productIds: [] as string[], active: true, startsAt: "", endsAt: ""
};

export function DiscountManager({ discounts, products }: { discounts: Discount[]; products: { id: string; name: string }[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Discount | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(empty);

  function openNew() {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  }
  function openEdit(discount: Discount) {
    setEditing(discount);
    setForm({
      code: discount.code,
      type: discount.type,
      value: discount.value,
      maxDiscount: discount.maxDiscount,
      minAmount: discount.minAmount,
      usageLimit: discount.usageLimit,
      perUserLimit: discount.perUserLimit,
      productIds: discount.productIds,
      active: discount.active,
      startsAt: discount.startsAt?.slice(0, 10) || "",
      endsAt: discount.endsAt?.slice(0, 10) || ""
    });
    setOpen(true);
  }
  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) { setForm((current) => ({ ...current, [key]: value })); }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch(editing ? `/api/admin/discounts/${editing.id}` : "/api/admin/discounts", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ذخیره کد تخفیف انجام نشد");
    toast.success(editing ? "کد تخفیف ویرایش شد" : "کد تخفیف ساخته شد");
    setOpen(false);
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("کد تخفیف حذف شود؟")) return;
    const response = await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    if (!response.ok) return toast.error("حذف انجام نشد");
    toast.success("کد تخفیف حذف شد");
    router.refresh();
  }

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">کدهای تخفیف</h1><p className="mt-2 text-sm text-muted-foreground">این بخش فقط برای Owner، Founder و Developer قابل دسترسی است.</p></div><Button onClick={openNew}><Plus className="h-4 w-4" /> کد تخفیف جدید</Button></div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{discounts.map((discount) => <Card key={discount.id} className="relative overflow-hidden p-5"><div className="absolute -left-10 -top-10 h-28 w-28 rounded-full bg-primary/5 blur-2xl" /><div className="relative flex items-start justify-between"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><BadgePercent className="h-5 w-5" /></span><div><code dir="ltr" className="text-lg font-black text-primary">{discount.code}</code><p className="mt-0.5 text-[10px] text-muted-foreground">{discount.type === "PERCENT" ? `٪${formatNumber(discount.value)} تخفیف` : `${formatToman(discount.value)} تخفیف`}</p></div></div><Badge tone={discount.active ? "success" : "muted"}>{discount.active ? "فعال" : "غیرفعال"}</Badge></div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-[10px] text-muted-foreground"><div className="rounded-lg bg-background/40 p-2.5">مصرف: <b className="text-foreground">{formatNumber(discount.usedCount)} / {discount.usageLimit ? formatNumber(discount.usageLimit) : "∞"}</b></div><div className="rounded-lg bg-background/40 p-2.5">سهم هر کاربر: <b className="text-foreground">{formatNumber(discount.perUserLimit)}</b></div>{discount.minAmount > 0 && <div className="rounded-lg bg-background/40 p-2.5">حداقل خرید: <b className="text-foreground">{formatToman(discount.minAmount)}</b></div>}{discount.maxDiscount && <div className="rounded-lg bg-background/40 p-2.5">سقف تخفیف: <b className="text-foreground">{formatToman(discount.maxDiscount)}</b></div>}</div>
      <p className="mt-3 text-[9px] text-muted-foreground">{discount.startsAt ? `از ${formatDate(discount.startsAt)}` : "بدون تاریخ شروع"} · {discount.endsAt ? `تا ${formatDate(discount.endsAt)}` : "بدون انقضا"}</p>
      <div className="mt-4 flex gap-2 border-t border-border pt-4"><Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(discount)}><Edit3 className="h-3.5 w-3.5" /> ویرایش</Button><Button variant="danger" size="sm" onClick={() => remove(discount.id)}><Trash2 className="h-3.5 w-3.5" /></Button></div>
    </Card>)}{!discounts.length && <Card className="col-span-full p-12 text-center text-sm text-muted-foreground"><BadgePercent className="mx-auto mb-3 h-8 w-8" /> هنوز کد تخفیفی ساخته نشده است.</Card>}</div>

    {open && <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}><Card className="my-8 w-full max-w-2xl p-6" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between"><h2 className="text-lg font-black">{editing ? "ویرایش کد تخفیف" : "کد تخفیف جدید"}</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
      <form onSubmit={save} className="mt-5 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><div><Label>کد</Label><Input required dir="ltr" value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} className="text-left font-mono uppercase" placeholder="APEX20" /></div><div><Label>نوع تخفیف</Label><Select value={form.type} onChange={(e) => set("type", e.target.value)}><option value="PERCENT">درصدی</option><option value="FIXED">مبلغ ثابت</option></Select></div><div><Label>{form.type === "PERCENT" ? "درصد تخفیف" : "مبلغ تخفیف (تومان)"}</Label><Input type="number" required min={1} max={form.type === "PERCENT" ? 100 : undefined} value={form.value} onChange={(e) => set("value", Number(e.target.value))} /></div><div><Label>سقف تخفیف (تومان)</Label><Input type="number" min={0} value={form.maxDiscount ?? ""} onChange={(e) => set("maxDiscount", e.target.value ? Number(e.target.value) : null)} placeholder="بدون سقف" /></div><div><Label>حداقل مبلغ خرید</Label><Input type="number" min={0} value={form.minAmount} onChange={(e) => set("minAmount", Number(e.target.value))} /></div><div><Label>سقف تعداد استفاده کلی</Label><Input type="number" min={1} value={form.usageLimit ?? ""} onChange={(e) => set("usageLimit", e.target.value ? Number(e.target.value) : null)} placeholder="نامحدود" /></div><div><Label>سهم هر کاربر</Label><Input type="number" min={1} value={form.perUserLimit} onChange={(e) => set("perUserLimit", Number(e.target.value))} /></div><div className="grid grid-cols-2 gap-2"><div><Label>شروع</Label><Input type="date" value={form.startsAt} onChange={(e) => set("startsAt", e.target.value)} /></div><div><Label>پایان</Label><Input type="date" value={form.endsAt} onChange={(e) => set("endsAt", e.target.value)} /></div></div></div>
        <div><Label>محدود به محصولات (خالی = همه)</Label><div className="grid max-h-40 gap-2 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-2">{products.map((product) => <label key={product.id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.productIds.includes(product.id)} onChange={(e) => set("productIds", e.target.checked ? [...form.productIds, product.id] : form.productIds.filter((id) => id !== product.id))} className="accent-[hsl(var(--primary))]" />{product.name}</label>)}</div></div>
        <label className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} className="accent-[hsl(var(--primary))]" /> کد تخفیف فعال باشد</label>
        <Button className="w-full" loading={loading}><Save className="h-4 w-4" /> ذخیره کد تخفیف</Button>
      </form></Card></div>}
  </div>;
}
