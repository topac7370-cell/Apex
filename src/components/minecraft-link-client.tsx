"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Copy, Link2, LoaderCircle, ShieldCheck, Unplug, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label, Select } from "./ui/input";
import { formatDate } from "@/lib/utils";

type Linked = { name: string; uuid: string; linkedAt: Date | null } | null;

export function MinecraftLinkClient({ linked, servers }: { linked: Linked; servers: { id: string; name: string; online: boolean }[] }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [serverId, setServerId] = useState(servers[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [challenge, setChallenge] = useState<{ code: string; command: string; username: string; serverName: string; expiresAt: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!challenge) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.floor((new Date(challenge.expiresAt).getTime() - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [challenge]);

  useEffect(() => {
    if (!challenge) return;
    const poll = setInterval(async () => {
      const response = await fetch("/api/minecraft/link", { cache: "no-store" });
      const data = await response.json();
      if (data.linked) {
        toast.success("اکانت ماینکرفت با موفقیت متصل شد!");
        setChallenge(null);
        router.refresh();
      }
    }, 3000);
    return () => clearInterval(poll);
  }, [challenge, router]);

  async function startLink(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/minecraft/link/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, serverId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setChallenge(data);
      toast.success("یوزرنیم در سرور پیدا شد؛ کد را داخل بازی وارد کن");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "بررسی یوزرنیم انجام نشد");
    } finally {
      setLoading(false);
    }
  }

  async function unlink() {
    if (!confirm("اتصال اکانت ماینکرفت قطع شود؟")) return;
    const response = await fetch("/api/minecraft/link", { method: "DELETE" });
    if (response.ok) { toast.success("اتصال اکانت قطع شد"); router.refresh(); }
  }

  async function copyCommand() {
    if (!challenge) return;
    await navigator.clipboard.writeText(challenge.command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (linked) {
    return (
      <div className="space-y-5">
        <div><h1 className="text-2xl font-black">اتصال اکانت ماینکرفت</h1><p className="mt-2 text-sm text-muted-foreground">اکانت بازی شما با تأیید داخل سرور به داشبورد متصل شده است.</p></div>
        <Card className="overflow-hidden border-success/30">
          <div className="bg-gradient-to-l from-success/15 to-transparent p-7 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-success/15 text-success"><CheckCircle2 className="h-10 w-10" /></div><h2 className="mt-5 text-xl font-black">اتصال برقرار است</h2><p dir="ltr" className="mt-2 font-mono text-2xl font-black text-primary">{linked.name}</p><p dir="ltr" className="mt-2 font-mono text-[10px] text-muted-foreground">{linked.uuid}</p>{linked.linkedAt && <p className="mt-3 text-xs text-muted-foreground">تاریخ اتصال: {formatDate(linked.linkedAt)}</p>}</div>
          <div className="flex flex-col gap-3 border-t border-border p-5 sm:flex-row"><div className="flex flex-1 items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-5 w-5 text-success" /> مالکیت این اکانت با کد داخل بازی تأیید شده است.</div><Button variant="danger" size="sm" onClick={unlink}><Unplug className="h-4 w-4" /> قطع اتصال</Button></div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-black">اتصال اکانت ماینکرفت</h1><p className="mt-2 text-sm text-muted-foreground">یوزرنیم دقیق خودت را وارد کن؛ سیستم بررسی می‌کند قبلاً وارد سرور شده‌ای یا نه، سپس مالکیت اکانت داخل بازی تأیید می‌شود.</p></div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Card className="p-6">
          {!challenge ? (
            <form onSubmit={startLink} className="space-y-5">
              <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary"><UserRound className="h-6 w-6" /></span><div><h2 className="font-bold">بررسی یوزرنیم در سرور</h2><p className="mt-1 text-xs text-muted-foreground">قبل از اتصال، حداقل یک بار وارد سرور شده باش.</p></div></div>
              <div><Label htmlFor="username">یوزرنیم ماینکرفت</Label><Input id="username" dir="ltr" required value={username} onChange={(e) => setUsername(e.target.value)} className="text-left font-mono" placeholder="Steve_2024" maxLength={16} /><p className="mt-2 text-[11px] text-muted-foreground">دقیقاً همان نامی که هنگام ورود به سرور داری؛ به حروف بزرگ و کوچک حساس نیست.</p></div>
              {servers.length > 1 && <div><Label>سرور</Label><Select value={serverId} onChange={(e) => setServerId(e.target.value)}>{servers.map((server) => <option key={server.id} value={server.id}>{server.name} {server.online ? "(آنلاین)" : "(آفلاین)"}</option>)}</Select></div>}
              <Button className="w-full" size="lg" loading={loading}><Link2 className="h-5 w-5" /> بررسی و دریافت کد اتصال</Button>
            </form>
          ) : (
            <div className="text-center">
              <Badge tone="success"><Check className="h-3.5 w-3.5" /> یوزرنیم {challenge.username} در سرور پیدا شد</Badge>
              <h2 className="mt-5 text-xl font-black">کد را داخل ماینکرفت وارد کن</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">وارد سرور <b className="text-foreground">{challenge.serverName}</b> شو و دستور زیر را در چت بازی بنویس:</p>
              <button onClick={copyCommand} className="mt-5 flex w-full items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 transition hover:bg-primary/10" dir="ltr"><code className="font-mono text-lg font-bold text-primary">{challenge.command}</code><span className="flex items-center gap-1.5 text-xs text-muted-foreground">{copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy"}</span></button>
              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin text-primary" /> در انتظار تأیید داخل بازی... <span className="font-mono text-warning">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span></div>
              <p className="mt-4 text-[11px] leading-6 text-muted-foreground">کد تا ۱۰ دقیقه معتبر است. بعد از اجرای دستور، این صفحه به‌صورت خودکار به‌روز می‌شود.</p>
              <Button variant="ghost" size="sm" className="mt-4" onClick={() => setChallenge(null)}>تغییر یوزرنیم</Button>
            </div>
          )}
        </Card>
        <Card className="h-fit p-5"><h3 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-5 w-5 text-success" /> چرا کد داخل بازی؟</h3><ol className="mt-4 space-y-4 text-xs leading-6 text-muted-foreground"><li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 font-bold text-primary">۱</span> فقط بررسی یوزرنیم کافی نیست؛ وگرنه هر کسی می‌توانست اکانت دیگری را متصل کند.</li><li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 font-bold text-primary">۲</span> دستور /apex verify ثابت می‌کند که به اکانت داخل سرور دسترسی داری.</li><li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 font-bold text-primary">۳</span> پس از اتصال، خریدهای بعدی با یک کلیک به همین اکانت ارسال می‌شوند.</li></ol></Card>
      </div>
    </div>
  );
}
