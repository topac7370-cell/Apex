"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { ArrowLeft, Github, LockKeyhole, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { EmbedAuthNotice } from "./embed-notice";
import { Card } from "./ui/card";
import { Input, Label } from "./ui/input";

export function AuthForm({ mode, oauth, callbackUrl, error }: {
  mode: "login" | "register";
  oauth: { google: boolean; github: boolean };
  callbackUrl: string;
  error?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const isLogin = mode === "login";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      if (!isLogin) {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "ثبت‌نام انجام نشد");
        toast.success("حساب شما ساخته شد؛ در حال ورود...");
      }

      const result = await signIn("credentials", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
        redirect: false,
        callbackUrl
      });

      if (!result || result.error) {
        throw new Error(result?.status === 401 || result?.error === "CredentialsSignin"
          ? "ایمیل یا رمز عبور اشتباه است"
          : "ورود انجام نشد؛ کمی بعد دوباره تلاش کن");
      }

      // تأیید واقعی نشست از سرور: اگر کوکی روی origin فعلی معتبر نباشد اینجا مشخص می‌شود
      const session = await fetch("/api/auth/session", { cache: "no-store" }).then((res) => res.json()).catch(() => null);
      if (!session?.user?.id) {
        // آخرین تلاش: بازنویسی کوکی نشست روی همین origin (محیط پیش‌نمایش/پروکسی)
        const synced = await fetch("/api/auth/sync", { method: "POST", cache: "no-store" }).then((res) => res.json()).catch(() => null);
        const retry = synced?.ok
          ? await fetch("/api/auth/session", { cache: "no-store" }).then((res) => res.json()).catch(() => null)
          : null;
        if (!retry?.user?.id) {
          throw new Error("نشست ذخیره نشد. اگر سایت را در پیش‌نمایش باز کرده‌ای، آن را در یک تب جدا باز کن یا کوکی‌ها را برای این دامنه اجازه بده.");
        }
      }

      toast.success(isLogin ? "خوش برگشتی!" : "حساب شما آماده است");
      router.replace(callbackUrl);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "عملیات انجام نشد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-black">{isLogin ? "ورود به Apex" : "ساخت حساب کاربری"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{isLogin ? "برای مدیریت خریدها و اکانت ماینکرفت وارد شو" : "چند ثانیه تا شروع ماجراجویی فاصله داری"}</p>
      </div>

      <EmbedAuthNotice className="mb-4" />

      {error && <div className="mb-4 rounded-lg border border-danger/30 bg-danger/10 p-3 text-center text-xs text-danger">ورود انجام نشد. اطلاعات را بررسی کن یا روش دیگری امتحان کن.</div>}

      {(oauth.google || oauth.github) && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            {oauth.google && <Button type="button" variant="outline" onClick={() => signIn("google", { callbackUrl })}><span className="text-base font-black">G</span> گوگل</Button>}
            {oauth.github && <Button type="button" variant="outline" onClick={() => signIn("github", { callbackUrl })}><Github className="h-4 w-4" /> گیت‌هاب</Button>}
          </div>
          <div className="my-6 flex items-center gap-3 text-[11px] text-muted-foreground"><span className="h-px flex-1 bg-border" /> یا با ایمیل <span className="h-px flex-1 bg-border" /></div>
        </>
      )}

      <form onSubmit={submit} className="space-y-4">
        {!isLogin && <div><Label htmlFor="name">نام نمایشی</Label><div className="relative"><UserRound className="absolute right-3.5 top-3.5 h-4 w-4 text-muted-foreground" /><Input id="name" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="pr-10" placeholder="مثلاً AliGamer" /></div></div>}
        <div><Label htmlFor="email">ایمیل</Label><div className="relative"><Mail className="absolute right-3.5 top-3.5 h-4 w-4 text-muted-foreground" /><Input id="email" dir="ltr" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="pr-10 text-left" placeholder="you@example.com" /></div></div>
        <div><Label htmlFor="password">رمز عبور</Label><div className="relative"><LockKeyhole className="absolute right-3.5 top-3.5 h-4 w-4 text-muted-foreground" /><Input id="password" dir="ltr" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="pr-10 text-left" placeholder="••••••••" /></div>{!isLogin && <p className="mt-1.5 text-[10px] text-muted-foreground">حداقل ۸ کاراکتر، شامل حرف انگلیسی و عدد</p>}</div>
        <Button className="w-full" size="lg" loading={loading}>{isLogin ? "ورود به حساب" : "ساخت حساب"}<ArrowLeft className="h-4 w-4" /></Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isLogin ? "حساب نداری؟" : "قبلاً ثبت‌نام کردی؟"}{" "}
        <Link href={`${isLogin ? "/register" : "/login"}?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-bold text-primary hover:underline">{isLogin ? "ثبت‌نام رایگان" : "وارد شو"}</Link>
      </p>
    </Card>
  );
}
