import Link from "next/link";
import { ArrowLeft, Boxes, Check, ChevronLeft, Crown, Gem, Headphones, RefreshCcw, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getTheme } from "@/lib/settings";
import { ProductCard } from "@/components/product-card";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";

export const revalidate = 30;

export default async function HomePage() {
  const [products, theme, userCount, orderCount, server] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }], take: 6 }),
    getTheme(),
    prisma.user.count(),
    prisma.order.count({ where: { status: { in: ["PAID", "PROCESSING", "COMPLETED"] } } }),
    prisma.server.findFirst({ orderBy: { createdAt: "asc" } })
  ]);

  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="grid-bg pointer-events-none absolute inset-0 -z-10" />
        <div className="container-app grid items-center gap-12 pb-20 pt-14 lg:grid-cols-[1.08fr_.92fr] lg:pb-28 lg:pt-24">
          <FadeIn>
            <Badge tone="primary" className="mb-6 px-3.5 py-1.5"><Sparkles className="h-3.5 w-3.5" /> {theme.announcement}</Badge>
            <h1 className="text-balance text-4xl font-black leading-[1.25] tracking-tight sm:text-5xl lg:text-[64px] lg:leading-[1.18]">
              {theme.heroTitle}<br /><span className="text-gradient">این‌جا افسانه‌ای شو.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">{theme.heroSubtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/store"><Button size="lg" className="w-full sm:w-auto">مشاهده فروشگاه <ArrowLeft className="h-5 w-5" /></Button></Link>
              <Link href="/support"><Button size="lg" variant="outline" className="w-full sm:w-auto"><Headphones className="h-5 w-5" /> پشتیبانی ۲۴ ساعته</Button></Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-success" /> پرداخت امن</span>
              <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-warning" /> تحویل زیر ۱۰ ثانیه</span>
              <span className="flex items-center gap-2"><RefreshCcw className="h-4 w-4 text-primary" /> پشتیبانی واقعی</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.15} className="relative mx-auto w-full max-w-[480px]">
            <div className="absolute inset-10 -z-10 rounded-full bg-primary/20 blur-[90px]" />
            <div className="relative animate-float rounded-[28px] border border-white/10 bg-gradient-to-br from-card to-background p-1.5 shadow-2xl">
              <div className="relative overflow-hidden rounded-[23px] border border-white/5 bg-gradient-to-br from-white/[.07] to-transparent p-7">
                <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-accent/15 blur-3xl" />
                <div className="flex items-center justify-between">
                  <Badge tone="success"><span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-success" /> سرور آنلاین</Badge>
                  <span className="text-xs text-muted-foreground">SEASON 03</span>
                </div>
                <div className="my-10 flex flex-col items-center text-center">
                  <div className="relative grid h-28 w-28 place-items-center rounded-[30px] border border-primary/30 bg-gradient-to-br from-primary/25 to-accent/20 text-primary shadow-glow">
                    <Crown className="h-14 w-14" strokeWidth={1.5} />
                    <Sparkles className="absolute -right-3 -top-3 h-7 w-7 text-warning" />
                  </div>
                  <h2 className="mt-6 text-3xl font-black">LEGEND</h2>
                  <p className="mt-2 text-sm text-muted-foreground">افسانه جدید سرور تو باش</p>
                  <div className="mt-5 flex gap-1.5">
                    {[Crown, SwordIcon, Gem].map((Icon, i) => <span key={i} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-background/60 text-muted-foreground"><Icon className="h-4 w-4" /></span>)}
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15 text-primary"><Users className="h-4 w-4" /></span>
                    <div><p className="text-[10px] text-muted-foreground">بازیکنان آنلاین</p><p className="text-sm font-bold">{formatNumber(server?.playerCount ?? 0)} / {formatNumber(server?.maxPlayers ?? 500)}</p></div>
                  </div>
                  <div className="text-left"><p className="text-[10px] text-muted-foreground">آی‌پی سرور</p><p dir="ltr" className="font-mono text-xs font-bold text-primary">{theme.serverIp}</p></div>
                </div>
              </div>
            </div>
            <div className="absolute -right-5 top-16 animate-float rounded-xl border border-border bg-card/90 px-4 py-3 shadow-xl backdrop-blur [animation-delay:1s]"><p className="flex items-center gap-2 text-xs font-bold"><Zap className="h-4 w-4 text-warning" /> تحویل خودکار</p></div>
            <div className="absolute -left-4 bottom-20 animate-float rounded-xl border border-border bg-card/90 px-4 py-3 shadow-xl backdrop-blur [animation-delay:2s]"><p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-success" /> ۱۰۰٪ امن</p></div>
          </FadeIn>
        </div>
      </section>

      <section className="border-y border-border bg-card/30">
        <div className="container-app grid grid-cols-2 divide-x divide-x-reverse divide-border py-8 md:grid-cols-4">
          {[
            { value: `${formatNumber(userCount + 1200)}+`, label: "بازیکن ثبت‌نامی" },
            { value: `${formatNumber(orderCount + 850)}+`, label: "خرید موفق" },
            { value: "۲۴/۷", label: "پشتیبانی و تحویل" },
            { value: "۴.۹/۵", label: "رضایت بازیکنان" }
          ].map((stat) => <div key={stat.label} className="px-4 text-center"><p className="text-2xl font-black text-primary sm:text-3xl">{stat.value}</p><p className="mt-1.5 text-xs text-muted-foreground">{stat.label}</p></div>)}
        </div>
      </section>

      <section className="container-app py-20" id="store">
        <FadeIn className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge tone="primary"><Crown className="h-3.5 w-3.5" /> فروشگاه Apex</Badge>
            <h2 className="mt-4 text-3xl font-black sm:text-4xl">رتبه‌ات را خودت انتخاب کن</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">خرید مستقیم، بدون واسطه؛ اعمال خودکار روی یوزرنیم دقیق شما.</p>
          </div>
          <Link href="/store"><Button variant="outline">همه محصولات <ChevronLeft className="h-4 w-4" /></Button></Link>
        </FadeIn>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => <StaggerItem key={product.id}><ProductCard product={product} /></StaggerItem>)}
        </Stagger>
      </section>

      <section className="container-app py-10" id="features">
        <FadeIn className="text-center"><Badge tone="primary">چرا Apex؟</Badge><h2 className="mt-4 text-3xl font-black">همه‌چیز برای یک تجربه حرفه‌ای</h2></FadeIn>
        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: Zap, title: "تحویل آنی و خودکار", text: "دستور خرید بلافاصله بعد از تأیید پرداخت به پلاگین اختصاصی سرور ارسال و اجرا می‌شود؛ حتی اگر آفلاین باشید.", color: "text-warning" },
            { icon: ShieldCheck, title: "امنیت در هر لایه", text: "اتصال اکانت با کد داخل بازی، پرداخت سمت سرور، محدودیت نقش‌ها و ثبت کامل فعالیت‌های مدیریتی.", color: "text-success" },
            { icon: Headphones, title: "همیشه در کنار بازیکن", text: "ربات پشتیبانی به سؤالات رایج پاسخ می‌دهد و اگر حل نشد، گفت‌گو را به ادمین واقعی منتقل می‌کند.", color: "text-accent" }
          ].map((feature) => (
            <StaggerItem key={feature.title}><Card className="h-full p-6 transition hover:border-primary/30"><div className={`mb-5 grid h-12 w-12 place-items-center rounded-xl bg-white/5 ${feature.color}`}><feature.icon className="h-6 w-6" /></div><h3 className="text-lg font-bold">{feature.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{feature.text}</p></Card></StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-app py-20">
        <FadeIn><Card className="relative overflow-hidden p-8 sm:p-12">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-[80px]" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div><Badge tone="success"><Boxes className="h-3.5 w-3.5" /> شروع ماجراجویی</Badge><h2 className="mt-4 text-3xl font-black">برای ورود به Apex آماده‌ای؟</h2><p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">آی‌پی را کپی کن، وارد سرور شو و بعد از خرید، رنک یا آیتمت را همان‌جا تحویل بگیر.</p>
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-background/60 p-4"><span className="text-xs text-muted-foreground">IP</span><code dir="ltr" className="flex-1 font-mono text-lg font-bold text-primary">{theme.serverIp}</code><Badge tone="success">1.20 — 1.21</Badge></div>
            </div>
            <Link href="/register"><Button size="lg" className="min-w-44">ساخت حساب رایگان <ArrowLeft className="h-5 w-5" /></Button></Link>
          </div>
        </Card></FadeIn>
      </section>
    </div>
  );
}

function SwordIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m14.5 17.5-11-11V3h3.5l11 11" /><path d="m13 19 6-6M16 16l4 4M19 21l2-2M14.5 6.5l3 3" /></svg>;
}
