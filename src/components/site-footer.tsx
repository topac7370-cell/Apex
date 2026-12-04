import Link from "next/link";
import { Crown, MessageCircle, Send, ShieldCheck, Zap } from "lucide-react";

export function SiteFooter({ siteName, serverIp }: { siteName: string; serverIp: string }) {
  return (
    <footer className="relative mt-24 border-t border-border bg-card/30">
      <div className="container-app grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-slate-950"><Crown className="h-5 w-5" /></span>
            <span className="text-xl font-black">{siteName}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-muted-foreground">فروشگاه رسمی سرور {siteName}. خرید امن رنک و آیتم، تحویل خودکار و پشتیبانی واقعی.</p>
          <div className="mt-4 flex gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground"><Send className="h-4 w-4" /></span>
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground"><MessageCircle className="h-4 w-4" /></span>
          </div>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold">دسترسی سریع</h4>
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <Link className="hover:text-primary" href="/store">فروشگاه</Link>
            <Link className="hover:text-primary" href="/dashboard">داشبورد بازیکن</Link>
            <Link className="hover:text-primary" href="/support">پشتیبانی و تیکت</Link>
            <Link className="hover:text-primary" href="/legal/terms">قوانین و مقررات</Link>
            <Link className="hover:text-primary" href="/legal/privacy">حریم خصوصی</Link>
            <Link className="hover:text-primary" href="/legal/refund">بازگشت وجه</Link>
            <Link className="hover:text-primary" href="/login">ورود | ثبت‌نام</Link>
          </div>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold">اطلاعات سرور</h4>
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <span>آی‌پی: <b dir="ltr" className="font-mono text-foreground">{serverIp}</b></span>
            <span>نسخه: 1.20 تا 1.21</span>
            <span>حالت: Survival / Economy</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> سرویس تحویل ۲۴ ساعته</span>
          </div>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold">خرید مطمئن</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3 text-xs"><ShieldCheck className="h-5 w-5 text-success" /><span>پرداخت امن از درگاه بانکی</span></div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3 text-xs"><Zap className="h-5 w-5 text-warning" /><span>تحویل خودکار بعد از پرداخت</span></div>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs leading-6 text-muted-foreground">
        © {new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date())} {siteName} — تمامی حقوق محفوظ است. این فروشگاه وابسته به Mojang یا Microsoft نیست.
        <span className="mx-2 opacity-40">|</span>
        <Link href="/legal/terms" className="hover:text-primary">قوانین</Link>
        <span className="mx-2 opacity-40">·</span>
        <Link href="/legal/privacy" className="hover:text-primary">حریم خصوصی</Link>
        <span className="mx-2 opacity-40">·</span>
        <Link href="/legal/refund" className="hover:text-primary">بازگشت وجه</Link>
      </div>
    </footer>
  );
}
