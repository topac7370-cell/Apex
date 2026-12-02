"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Blocks, ChevronLeft, CreditCard, Headphones, LayoutDashboard, Link2, Menu, Settings, Shield, ShoppingBag, UserRound, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { hasRole, ADMIN_ROLES, ROLE_LABELS } from "@/lib/constants";

const items = [
  { href: "/dashboard", label: "نمای کلی", icon: LayoutDashboard },
  { href: "/dashboard/orders", label: "سفارش‌ها و رسیدها", icon: CreditCard },
  { href: "/dashboard/link-minecraft", label: "اتصال اکانت ماینکرفت", icon: Link2 },
  { href: "/dashboard/tickets", label: "تیکت‌های پشتیبانی", icon: Headphones },
  { href: "/dashboard/settings", label: "تنظیمات حساب", icon: Settings }
];

export function DashboardShell({ children, user }: { children: React.ReactNode; user: { name: string | null; email: string; role: string; minecraftName: string | null } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-primary/25 to-accent/20 text-primary"><UserRound className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user.name || "بازیکن Apex"}</p><p dir="ltr" className="truncate text-left text-[10px] text-muted-foreground">{user.email}</p></div>
        <Badge tone={user.role === "USER" ? "muted" : "primary"}>{ROLE_LABELS[user.role] || user.role}</Badge>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active = pathname === item.href;
          return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition", active ? "bg-primary/15 font-bold text-primary" : "text-muted-foreground hover:bg-white/5 hover:text-foreground")}><item.icon className="h-4 w-4" />{item.label}{active && <ChevronLeft className="mr-auto h-4 w-4" />}</Link>;
        })}
        <div className="my-3 h-px bg-border" />
        <Link href="/store" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"><ShoppingBag className="h-4 w-4" /> خرید رنک و آیتم</Link>
        {hasRole(user.role, ADMIN_ROLES) && <Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"><Shield className="h-4 w-4" /> پنل مدیریت</Link>}
        {hasRole(user.role, ["DEVELOPER", "OWNER", "FOUNDER"]) && <Link href="/developer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-accent hover:bg-accent/10"><Blocks className="h-4 w-4" /> پنل دولوپر</Link>}
      </nav>
      <div className="m-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-xs font-bold">اکانت ماینکرفت</p>
        {user.minecraftName ? <p dir="ltr" className="mt-2 text-left font-mono text-sm text-primary">{user.minecraftName}</p> : <><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">برای تحویل سریع‌تر، اکانتت رو متصل کن.</p><Link href="/dashboard/link-minecraft" className="mt-2 inline-block text-xs font-bold text-primary">اتصال اکانت ←</Link></>}
      </div>
    </div>
  );

  return (
    <div className="container-app py-6 sm:py-9">
      <div className="mb-4 flex items-center justify-between lg:hidden"><h2 className="font-black">داشبورد بازیکن</h2><Button variant="outline" size="sm" onClick={() => setOpen(true)}><Menu className="h-4 w-4" /> منو</Button></div>
      {open && <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}><aside className="absolute right-0 top-0 h-full w-[290px] border-l border-border bg-card" onClick={(e) => e.stopPropagation()}><button className="absolute left-3 top-3 z-10" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>{nav}</aside></div>}
      <div className="grid items-start gap-6 lg:grid-cols-[265px_1fr]"><aside className="sticky top-24 hidden overflow-hidden rounded-xl border border-border bg-card/70 lg:block">{nav}</aside><div className="min-w-0">{children}</div></div>
    </div>
  );
}
