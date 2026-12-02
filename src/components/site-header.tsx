"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Blocks, ChevronDown, Crown, LayoutDashboard, LogOut, Menu, MessageCircle,
  Shield, ShoppingBag, UserRound, X, Copy, Check
} from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { ADMIN_ROLES, DEVELOPER_ROLES, hasRole } from "@/lib/constants";

const nav = [
  { href: "/store", label: "فروشگاه", icon: ShoppingBag },
  { href: "/support", label: "پشتیبانی", icon: MessageCircle },
  { href: "/#features", label: "چرا Apex؟", icon: Blocks }
];

export function SiteHeader({ siteName, serverIp }: { siteName: string; serverIp: string }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const copyIp = async () => {
    await navigator.clipboard.writeText(serverIp);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className={cn("sticky top-0 z-50 transition-all duration-300", scrolled ? "border-b border-border/70 bg-background/80 shadow-lg backdrop-blur-xl" : "bg-transparent")}>
      <div className="container-app flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-slate-950 shadow-glow transition-transform group-hover:rotate-6">
            <Crown className="h-5 w-5" strokeWidth={2.6} />
          </span>
          <span className="text-xl font-black tracking-tight">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-white/5 hover:text-foreground",
                pathname === item.href ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button onClick={copyIp} className="group flex h-10 items-center gap-2 rounded-lg border border-border bg-card/50 px-3 text-xs transition hover:border-primary/50" title="کپی آی‌پی سرور">
            <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_10px_hsl(var(--success))]" />
            <span dir="ltr" className="font-mono text-muted-foreground group-hover:text-foreground">{serverIp}</span>
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
          </button>
          {status === "loading" ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-white/5" />
          ) : session?.user ? (
            <div className="flex items-center gap-2">
              {hasRole(session.user.role, ADMIN_ROLES) && (
                <Link href="/admin" className="grid h-10 w-10 place-items-center rounded-lg border border-border text-muted-foreground transition hover:border-primary/50 hover:text-primary" title="پنل مدیریت">
                  <Shield className="h-4 w-4" />
                </Link>
              )}
              {hasRole(session.user.role, DEVELOPER_ROLES) && (
                <Link href="/developer" className="hidden h-10 items-center gap-1.5 rounded-lg border border-accent/30 bg-accent/10 px-3 text-xs font-semibold text-accent transition hover:bg-accent/20 xl:flex">
                  <Blocks className="h-4 w-4" /> دولوپر
                </Link>
              )}
              <Link href="/dashboard" className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:brightness-110">
                <LayoutDashboard className="h-4 w-4" /> داشبورد
              </Link>
              <button onClick={() => signOut({ redirect: false }).then(() => window.location.assign("/"))} className="grid h-10 w-10 place-items-center rounded-lg border border-border text-muted-foreground transition hover:border-danger/50 hover:text-danger" title="خروج">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link href="/login"><Button size="md"><UserRound className="h-4 w-4" /> ورود | ثبت‌نام</Button></Link>
          )}
        </div>

        <button className="grid h-10 w-10 place-items-center rounded-lg border border-border md:hidden" onClick={() => setOpen(!open)} aria-label="منو">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-b border-border bg-background/95 backdrop-blur-xl md:hidden">
            <div className="container-app flex flex-col gap-2 py-4">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground">
                  <item.icon className="h-4 w-4" /> {item.label}
                </Link>
              ))}
              <button onClick={copyIp} className="flex items-center justify-between rounded-lg border border-border px-3 py-3 text-xs">
                <span dir="ltr" className="font-mono">{serverIp}</span>
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              </button>
              {session?.user ? (
                <>
                  <Link href="/dashboard"><Button className="w-full"><LayoutDashboard className="h-4 w-4" /> داشبورد</Button></Link>
                  {hasRole(session.user.role, ADMIN_ROLES) && <Link href="/admin"><Button variant="outline" className="w-full"><Shield className="h-4 w-4" /> مدیریت</Button></Link>}
                  <Button variant="ghost" onClick={() => signOut({ redirect: false }).then(() => window.location.assign("/"))}><LogOut className="h-4 w-4" /> خروج از حساب</Button>
                </>
              ) : <Link href="/login"><Button className="w-full">ورود | ثبت‌نام</Button></Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
