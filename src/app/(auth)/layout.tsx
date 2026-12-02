import Link from "next/link";
import { Crown, ShieldCheck, Zap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-app grid min-h-[calc(100vh-72px)] items-center gap-10 py-10 lg:grid-cols-2">
      <div className="hidden lg:block">
        <div className="relative overflow-hidden rounded-[28px] border border-border bg-gradient-to-br from-card to-background p-10">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/15 blur-[80px]" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-accent/15 blur-[80px]" />
          <div className="relative">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-slate-950"><Crown className="h-7 w-7" /></div>
            <h2 className="mt-8 text-4xl font-black leading-snug">به خانواده <span className="text-gradient">Apex</span> خوش اومدی</h2>
            <p className="mt-4 max-w-md text-sm leading-8 text-muted-foreground">با ساخت حساب می‌تونی خریدهات رو مدیریت کنی، اکانت ماینکرفتت رو امن متصل کنی و تیکت‌های پشتیبانی رو پیگیری کنی.</p>
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-sm"><span className="grid h-9 w-9 place-items-center rounded-lg bg-success/10 text-success"><ShieldCheck className="h-4 w-4" /></span> اتصال امن اکانت با تأیید داخل بازی</div>
              <div className="flex items-center gap-3 text-sm"><span className="grid h-9 w-9 place-items-center rounded-lg bg-warning/10 text-warning"><Zap className="h-4 w-4" /></span> تحویل خودکار سفارش‌ها، حتی وقتی آفلاینی</div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        {children}
        <p className="mt-6 text-center text-xs leading-6 text-muted-foreground">با ورود یا ثبت‌نام، <Link href="/support" className="text-primary">قوانین و مقررات</Link> Apex را می‌پذیری.</p>
      </div>
    </div>
  );
}
