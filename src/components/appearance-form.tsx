"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { useState } from "react";
import { Check, Crown, Paintbrush, RotateCcw, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label, Textarea } from "./ui/input";
import { DEFAULT_THEME, type ThemeSettings } from "@/lib/constants";
import { hexToHslString, hslStringToHex } from "@/lib/colors";

type Preset = {
  name: string;
  primary: string;
  accent: string;
  background: string;
  card: string;
  foreground: string;
  mutedForeground: string;
  border: string;
};

/** پالت‌های آماده — با یک کلیک کل رنگ‌بندی سایت عوض می‌شود. */
const presets: Preset[] = [
  { name: "Apex بنفش", primary: "262 83% 62%", accent: "190 95% 55%", background: "240 30% 5%", card: "240 25% 8%", foreground: "0 0% 98%", mutedForeground: "240 10% 65%", border: "240 20% 16%" },
  { name: "زمردی", primary: "152 70% 45%", accent: "84 80% 55%", background: "160 28% 5%", card: "160 22% 8%", foreground: "150 20% 97%", mutedForeground: "160 12% 65%", border: "160 20% 15%" },
  { name: "اقیانوس", primary: "205 90% 55%", accent: "45 95% 58%", background: "215 40% 6%", card: "215 32% 9%", foreground: "210 25% 98%", mutedForeground: "210 15% 66%", border: "215 25% 17%" },
  { name: "قرمز آتشین", primary: "0 80% 58%", accent: "32 95% 55%", background: "0 25% 5%", card: "0 20% 8%", foreground: "0 0% 98%", mutedForeground: "0 8% 66%", border: "0 18% 16%" },
  { name: "طلایی", primary: "42 92% 55%", accent: "20 90% 55%", background: "35 25% 6%", card: "35 20% 9%", foreground: "40 20% 97%", mutedForeground: "40 10% 65%", border: "35 18% 17%" },
  { name: "مینیمال", primary: "220 10% 92%", accent: "220 8% 70%", background: "220 8% 6%", card: "220 8% 10%", foreground: "0 0% 98%", mutedForeground: "220 6% 62%", border: "220 8% 20%" }
];

const colorFields: { key: keyof ThemeSettings; label: string; hint: string }[] = [
  { key: "primary", label: "رنگ اصلی", hint: "دکمه‌ها و تأکیدها" },
  { key: "accent", label: "رنگ مکمل", hint: "گرادیان و هایلایت" },
  { key: "background", label: "پس‌زمینه", hint: "رنگ کلی سایت" },
  { key: "card", label: "کارت‌ها", hint: "پنل‌ها و باکس‌ها" },
  { key: "foreground", label: "متن اصلی", hint: "تیترها و متن" },
  { key: "mutedForeground", label: "متن فرعی", hint: "توضیحات" },
  { key: "border", label: "خطوط", hint: "border ها" }
];

export function AppearanceForm({ initial }: { initial: ThemeSettings }) {
  const router = useRouter();
  const [theme, setTheme] = useState(initial);
  const [loading, setLoading] = useState(false);
  function set<K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) { setTheme((current) => ({ ...current, [key]: value })); }

  async function save() {
    setLoading(true);
    const response = await fetch("/api/admin/settings/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(theme)
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ذخیره تنظیمات انجام نشد");
    toast.success("ظاهر سایت به‌روز شد");
    router.refresh();
  }

  const previewStyle = {
    "--primary": theme.primary,
    "--accent": theme.accent,
    "--background": theme.background,
    "--card": theme.card,
    "--foreground": theme.foreground,
    "--muted-foreground": theme.mutedForeground,
    "--border": theme.border,
    "--radius": `${theme.radius}px`
  } as CSSProperties;

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">ظاهر و شخصی‌سازی</h1><p className="mt-2 text-sm text-muted-foreground">پالت رنگی، گردی گوشه‌ها، فونت، انیمیشن و متن‌های اصلی سایت را تغییر بده.</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => setTheme(DEFAULT_THEME)}><RotateCcw className="h-4 w-4" /> پیش‌فرض</Button><Button onClick={save} loading={loading}><Save className="h-4 w-4" /> ذخیره تغییرات</Button></div></div>
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <Card className="p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-bold"><Paintbrush className="h-5 w-5 text-primary" /> پالت رنگی</h2><span className="text-[10px] text-muted-foreground">یک پالت آماده انتخاب کن یا تک‌تک رنگ‌ها را تغییر بده</span></div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">{presets.map((preset) => { const active = theme.primary === preset.primary && theme.background === preset.background; return <button key={preset.name} type="button" onClick={() => setTheme((current) => ({ ...current, primary: preset.primary, accent: preset.accent, background: preset.background, card: preset.card, foreground: preset.foreground, mutedForeground: preset.mutedForeground, border: preset.border }))} className={`group relative overflow-hidden rounded-xl border p-3 text-right transition ${active ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50"}`} style={{ background: `hsl(${preset.background})` }}><div className="flex items-center gap-1.5">{[preset.primary, preset.accent, preset.card, preset.border].map((color) => <span key={color} className="h-5 w-5 rounded-full border border-white/10" style={{ background: `hsl(${color})` }} />)}</div><p className="mt-2 text-[10px] font-bold" style={{ color: `hsl(${preset.foreground})` }}>{preset.name}</p>{active && <Check className="absolute left-2 top-2 h-3.5 w-3.5 text-primary" />}</button>; })}</div><div className="mt-5 grid gap-4 sm:grid-cols-2">{colorFields.map((field) => <div key={field.key} className="rounded-xl border border-border bg-background/30 p-3"><div className="flex items-center justify-between"><div><Label className="mb-0">{field.label}</Label><p className="mt-0.5 text-[9px] text-muted-foreground">{field.hint}</p></div><input type="color" aria-label={field.label} value={hslStringToHex(String(theme[field.key]))} onChange={(e) => set(field.key, hexToHslString(e.target.value) as never)} className="h-10 w-12 cursor-pointer rounded-lg border border-border bg-transparent p-1" /></div><Input dir="ltr" value={String(theme[field.key])} onChange={(e) => set(field.key, e.target.value as never)} className="mt-2 h-8 text-left font-mono text-[10px]" /></div>)}</div></Card>
        <Card className="space-y-5 p-5"><h2 className="font-bold">چیدمان و حرکت</h2><div><div className="flex justify-between"><Label>گردی گوشه‌ها</Label><span className="text-xs text-primary">{theme.radius}px</span></div><input type="range" min={4} max={28} value={theme.radius} onChange={(e) => set("radius", Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" /></div><div><div className="flex justify-between"><Label>اندازه کلی فونت</Label><span className="text-xs text-primary">٪{theme.fontScale}</span></div><input type="range" min={85} max={115} value={theme.fontScale} onChange={(e) => set("fontScale", Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" /></div><label className="flex items-center justify-between rounded-xl border border-border p-4"><div><p className="text-sm font-bold">انیمیشن‌ها</p><p className="mt-1 text-[10px] text-muted-foreground">حرکت کارت‌ها، ورود المان‌ها و افکت‌های شناور</p></div><input type="checkbox" checked={theme.animations} onChange={(e) => set("animations", e.target.checked)} className="h-5 w-5 accent-[hsl(var(--primary))]" /></label><label className="flex items-center justify-between rounded-xl border border-border p-4"><div><p className="text-sm font-bold">افکت شیشه‌ای</p><p className="mt-1 text-[10px] text-muted-foreground">بلور پس‌زمینه در هدر و کارت‌ها</p></div><input type="checkbox" checked={theme.glass} onChange={(e) => set("glass", e.target.checked)} className="h-5 w-5 accent-[hsl(var(--primary))]" /></label></Card>
        <Card className="space-y-4 p-5"><h2 className="font-bold">هویت و متن صفحه اصلی</h2><div className="grid gap-4 sm:grid-cols-2"><div><Label>نام سایت</Label><Input value={theme.siteName} onChange={(e) => set("siteName", e.target.value)} /></div><div><Label>آی‌پی نمایشی سرور</Label><Input dir="ltr" value={theme.serverIp} onChange={(e) => set("serverIp", e.target.value)} className="text-left font-mono" /></div></div><div><Label>نوار اطلاع‌رسانی</Label><Input value={theme.announcement} onChange={(e) => set("announcement", e.target.value)} /></div><div><Label>تیتر اصلی</Label><Input value={theme.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} /></div><div><Label>توضیحات اصلی</Label><Textarea value={theme.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} /></div></Card>
      </div>
      <div><Card className="sticky top-24 overflow-hidden"><div className="border-b border-border p-4"><h2 className="text-sm font-bold">پیش‌نمایش زنده</h2><p className="mt-1 text-[10px] text-muted-foreground">نمای تقریبی صفحه اصلی</p></div><div style={previewStyle} className="bg-background p-5 text-foreground"><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-slate-950"><Crown className="h-4 w-4" /></span><b className="text-sm">{theme.siteName}</b></div><span className="rounded-md bg-primary px-3 py-1.5 text-[9px] font-bold text-primary-foreground">ورود</span></div><Badge tone="primary"><Sparkles className="h-3 w-3" /> {theme.announcement.slice(0, 32)}...</Badge><h3 className="mt-4 text-2xl font-black leading-snug">{theme.heroTitle}<br /><span className="text-gradient">این‌جا افسانه‌ای شو.</span></h3><p className="mt-3 text-[10px] leading-5 text-muted-foreground">{theme.heroSubtitle}</p><div className="mt-5 rounded-xl border border-border bg-card p-4"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary"><Crown className="h-6 w-6" /></span><div><p className="text-sm font-bold">رنک LEGEND</p><p className="mt-1 text-[9px] text-muted-foreground">کامل‌ترین پک Apex</p></div></div><div className="mt-4 flex items-center justify-between"><span className="text-sm font-black text-primary">۷۹۹,۰۰۰ تومان</span><span className="rounded-lg bg-primary px-3 py-2 text-[9px] font-bold text-primary-foreground">خرید</span></div></div><div className="mt-4 flex items-center gap-2 text-[9px] text-success"><Check className="h-3.5 w-3.5" /> پرداخت امن و تحویل خودکار</div></div></Card></div>
    </div>
  </div>;
}
