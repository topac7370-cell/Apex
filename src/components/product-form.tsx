"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label, Select, Textarea } from "./ui/input";

type Option = { id: string; name: string };
export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  icon: string;
  color: string;
  badge: string | null;
  type: string;
  durationDays: number | null;
  features: string[];
  commands: string[];
  active: boolean;
  featured: boolean;
  sortOrder: number;
  stock: number | null;
  categoryId: string | null;
  serverId: string | null;
};

export function ProductForm({ initial, categories, servers }: { initial: ProductFormData; categories: Option[]; servers: Option[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    ...initial,
    featuresText: initial.features.join("\n"),
    commandsText: initial.commands.join("\n")
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const payload = {
      name: form.name,
      slug: form.slug,
      shortDescription: form.shortDescription,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      icon: form.icon,
      color: form.color,
      badge: form.badge || null,
      type: form.type,
      durationDays: form.durationDays ? Number(form.durationDays) : null,
      features: form.featuresText.split("\n").map((x) => x.trim()).filter(Boolean),
      commands: form.commandsText.split("\n").map((x) => x.trim()).filter(Boolean),
      active: form.active,
      featured: form.featured,
      sortOrder: Number(form.sortOrder),
      stock: form.stock !== null && String(form.stock) !== "" ? Number(form.stock) : null,
      categoryId: form.categoryId || null,
      serverId: form.serverId || null
    };
    const response = await fetch(initial.id ? `/api/admin/products/${initial.id}` : "/api/admin/products", {
      method: initial.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ذخیره محصول انجام نشد");
    toast.success(initial.id ? "محصول ویرایش شد" : "محصول ساخته شد");
    router.push("/admin/products");
    router.refresh();
  }

  return <form onSubmit={submit} className="space-y-5">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><button type="button" onClick={() => router.back()} className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"><ArrowRight className="h-3.5 w-3.5" /> بازگشت</button><h1 className="text-2xl font-black">{initial.id ? "ویرایش محصول" : "محصول جدید"}</h1></div><Button loading={loading}><Save className="h-4 w-4" /> ذخیره محصول</Button></div>
    <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <Card className="space-y-4 p-5"><h2 className="font-bold">اطلاعات اصلی</h2><div className="grid gap-4 sm:grid-cols-2"><div><Label>نام محصول</Label><Input required value={form.name} onChange={(e) => set("name", e.target.value)} /></div><div><Label>Slug انگلیسی</Label><Input dir="ltr" required value={form.slug} onChange={(e) => set("slug", e.target.value)} className="text-left font-mono" placeholder="vip-plus" /></div></div><div><Label>توضیح کوتاه</Label><Input required maxLength={250} value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></div><div><Label>توضیحات کامل</Label><Textarea required value={form.description} onChange={(e) => set("description", e.target.value)} /></div><div className="grid gap-4 sm:grid-cols-3"><div><Label>قیمت (تومان)</Label><Input required type="number" min={0} value={form.price} onChange={(e) => set("price", Number(e.target.value))} /></div><div><Label>قیمت قبل از تخفیف</Label><Input type="number" min={0} value={form.compareAtPrice ?? ""} onChange={(e) => set("compareAtPrice", e.target.value ? Number(e.target.value) : null)} /></div><div><Label>ترتیب نمایش</Label><Input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} /></div></div></Card>
        <Card className="space-y-4 p-5"><h2 className="font-bold">ویژگی‌ها و تحویل خودکار</h2><div><Label>ویژگی‌ها (هر خط یک مورد)</Label><Textarea dir="rtl" value={form.featuresText} onChange={(e) => set("featuresText", e.target.value)} placeholder={"۲ خانه اضافه\nکیت VIP\nرنگ اختصاصی چت"} /></div><div><Label>دستورات تحویل (هر خط یک دستور)</Label><Textarea dir="ltr" value={form.commandsText} onChange={(e) => set("commandsText", e.target.value)} className="text-left font-mono text-xs" placeholder={"lp user {player} parent set vip\ngive {player} minecraft:diamond 1"} /><p className="mt-2 text-[10px] leading-5 text-muted-foreground">Placeholder ها: <code dir="ltr">{`{player}`}</code> یوزرنیم، <code dir="ltr">{`{uuid}`}</code>، <code dir="ltr">{`{order}`}</code>، <code dir="ltr">{`{product}`}</code>، <code dir="ltr">{`{quantity}`}</code>. دستور بدون / نوشته می‌شود.</p></div></Card>
      </div>
      <div className="space-y-5">
        <Card className="space-y-4 p-5"><h2 className="font-bold">دسته‌بندی و نوع</h2><div><Label>نوع محصول</Label><Select value={form.type} onChange={(e) => set("type", e.target.value)}><option value="RANK">رنک</option><option value="ITEM">آیتم</option><option value="COIN">سکه</option><option value="KEY">کلید</option><option value="OTHER">سایر</option></Select></div><div><Label>دسته</Label><Select value={form.categoryId || ""} onChange={(e) => set("categoryId", e.target.value || null)}><option value="">بدون دسته</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></div><div><Label>سرور مقصد تحویل</Label><Select value={form.serverId || ""} onChange={(e) => set("serverId", e.target.value || null)}><option value="">اولین سرور فعال</option>{servers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></div><div><Label>مدت اعتبار (روز)</Label><Input type="number" min={1} value={form.durationDays ?? ""} onChange={(e) => set("durationDays", e.target.value ? Number(e.target.value) : null)} placeholder="برای آیتم خالی بماند" /></div><div><Label>موجودی (اختیاری)</Label><Input type="number" min={0} value={form.stock ?? ""} onChange={(e) => set("stock", e.target.value ? Number(e.target.value) : null)} /></div></Card>
        <Card className="space-y-4 p-5"><h2 className="font-bold">ظاهر کارت</h2><div><Label>آیکون</Label><Select value={form.icon} onChange={(e) => set("icon", e.target.value)}>{["Crown", "Shield", "ShieldCheck", "Sword", "Coins", "KeyRound", "Package", "Gem", "Sparkles", "Zap"].map((icon) => <option key={icon} value={icon}>{icon}</option>)}</Select></div><div><Label>رنگ</Label><div className="flex gap-2"><Input type="color" value={form.color} onChange={(e) => set("color", e.target.value)} className="h-11 w-16 p-1" /><Input dir="ltr" value={form.color} onChange={(e) => set("color", e.target.value)} className="text-left font-mono" /></div></div><div><Label>برچسب</Label><Input value={form.badge || ""} onChange={(e) => set("badge", e.target.value)} placeholder="محبوب، ویژه، تخفیف" /></div><label className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" /> محصول فعال و قابل خرید</label><label className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" /> نمایش به‌عنوان محصول ویژه</label></Card>
      </div>
    </div>
  </form>;
}
