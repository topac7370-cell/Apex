"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BadgePercent, Boxes, ChevronLeft, CreditCard, Crown, FileText, LayoutDashboard,
  Menu, MessageSquareText, Paintbrush, Server, Shield, ShoppingBag, Users, Wrench, X, Package
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { hasRole, DEVELOPER_ROLES, DISCOUNT_ROLES, OWNER_ROLES, ROLE_LABELS } from "@/lib/constants";

const nav = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, roles: null },
  { href: "/admin/products", label: "محصولات", icon: ShoppingBag, roles: null },
  { href: "/admin/orders", label: "سفارش‌ها و تحویل", icon: CreditCard, roles: null },
  { href: "/admin/players", label: "بازیکنان سرور", icon: Users, roles: null },
  { href: "/admin/users", label: "کاربران و نقش‌ها", icon: Shield, roles: null },
  { href: "/admin/discounts", label: "کدهای تخفیف", icon: BadgePercent, roles: DISCOUNT_ROLES },
  { href: "/admin/support", label: "پشتیبانی و ربات", icon: MessageSquareText, roles: null },
  { href: "/admin/servers", label: "سرورها و پلاگین", icon: Server, roles: null },
  { href: "/admin/setup", label: "راه‌اندازی سرور", icon: Wrench, roles: null },
  { href: "/admin/appearance", label: "ظاهر و شخصی‌سازی", icon: Paintbrush, roles: null },
  { href: "/admin/audit", label: "لاگ فعالیت‌ها", icon: FileText, roles: OWNER_ROLES }
];

export function AdminShell({ children, user }: { children: React.ReactNode; user: { name: string | null; email: string; role: string } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const visible = nav.filter((item) => !item.roles || hasRole(user.role, item.roles));
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-slate-950"><Crown className="h-5 w-5" /></span><div><p className="font-black">APEX <span className="text-primary">ADMIN</span></p><p className="text-[9px] text-muted-foreground">مرکز مدیریت فروشگاه و سرور</p></div></div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">{visible.map((item) => {
        const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
        return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition", active ? "bg-primary/15 font-bold text-primary" : "text-muted-foreground hover:bg-white/5 hover:text-foreground")}><item.icon className="h-4 w-4" />{item.label}{active && <ChevronLeft className="mr-auto h-4 w-4" />}</Link>;
      })}
        <div className="my-3 h-px bg-border" />
        {hasRole(user.role, DEVELOPER_ROLES) && <Link href="/developer" className="flex items-center gap-3 rounded-lg border border-accent/20 bg-accent/5 px-3 py-2.5 text-[13px] text-accent"><Boxes className="h-4 w-4" /> پنل اختصاصی دولوپر</Link>}
        <Link href="/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-muted-foreground hover:bg-white/5"><Package className="h-4 w-4" /> بازگشت به داشبورد</Link>
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Shield className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{user.name || "مدیر"}</p><p className="truncate text-[9px] text-muted-foreground">{user.email}</p></div><Badge tone="primary">{ROLE_LABELS[user.role]}</Badge></div>
    </div>
  );
  return <div className="min-h-[calc(100vh-72px)]"><div className="flex items-center justify-between border-b border-border bg-card/50 px-4 py-3 lg:hidden"><span className="text-sm font-black">پنل مدیریت</span><Button size="sm" variant="outline" onClick={() => setOpen(true)}><Menu className="h-4 w-4" /> منو</Button></div>{open && <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}><aside className="absolute right-0 top-0 h-full w-[285px] border-l border-border bg-card" onClick={(e) => e.stopPropagation()}><button className="absolute left-3 top-3 z-10" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>{sidebar}</aside></div>}<div className="grid lg:grid-cols-[265px_1fr]"><aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] border-l border-border bg-card/50 lg:block">{sidebar}</aside><main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main></div></div>;
}
