"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, PlugZap, Plus, RefreshCcw, Server, Settings2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Label } from "./ui/input";
import { formatDate, formatNumber } from "@/lib/utils";

type ServerItem = {
  id: string;
  name: string;
  host: string | null;
  port: number;
  tokenPrefix: string;
  online: boolean;
  playerCount: number;
  maxPlayers: number;
  version: string | null;
  plugins: string[];
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count: { players: number; deliveries: number };
};

type LiveStatus = {
  id: string;
  online: boolean;
  playerCount: number;
  maxPlayers: number;
  lastSeenAt: string | null;
  stale: boolean;
  queuedDeliveries: number;
  queuedCommands: number;
};

export function ServerManager({ servers }: { servers: ServerItem[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [host, setHost] = useState("");
  const [port, setPort] = useState(25565);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<{ value: string; serverName: string } | null>(null);
  const [origin, setOrigin] = useState("https://your-domain.ir");
  const [copied, setCopied] = useState(false);
  const [live, setLive] = useState<Record<string, LiveStatus>>({});
  useEffect(() => setOrigin(window.location.origin), []);

  const refreshLive = useCallback(async () => {
    const response = await fetch("/api/admin/servers/status", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    setLive(Object.fromEntries((data.servers || []).map((item: LiveStatus) => [item.id, item])));
  }, []);

  useEffect(() => {
    refreshLive();
    const timer = setInterval(refreshLive, 5000);
    return () => clearInterval(timer);
  }, [refreshLive]);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch("/api/admin/servers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, host, port })
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ساخت سرور انجام نشد");
    setToken({ value: data.token, serverName: data.server.name });
    setName(""); setHost("");
    router.refresh();
  }

  async function rotate(server: ServerItem) {
    if (!confirm(`توکن ${server.name} عوض شود؟ پلاگین فعلی تا تنظیم توکن جدید قطع می‌شود.`)) return;
    const response = await fetch(`/api/admin/servers/${server.id}/token`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) return toast.error("تعویض توکن انجام نشد");
    setToken({ value: data.token, serverName: server.name });
    router.refresh();
  }

  const config = token ? `# plugins/ApexBridge/config.yml\nwebsite-url: "${origin}"\ntoken: "${token.value}"\npoll-interval-seconds: 4\n# بعد از ذخیره: /apexbridge reload` : "";

  async function copyConfig() {
    await navigator.clipboard.writeText(config);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return <div className="space-y-5">
    <div><h1 className="text-2xl font-black">سرورها و اتصال پلاگین</h1><p className="mt-2 text-sm text-muted-foreground">پلاگین ApexBridge روی سرور نصب می‌شود و بدون باز کردن پورت، سفارش‌ها و دستورها را از سایت می‌گیرد.</p></div>
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-4">{servers.map((server) => { const status = live[server.id]; const lastSeen = status?.lastSeenAt ?? server.lastSeenAt; const online = Boolean(status ? !status.stale : server.online && server.lastSeenAt && Date.now() - new Date(server.lastSeenAt).getTime() < 120000); return <Card key={server.id} className="overflow-hidden"><div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"><span className={`grid h-12 w-12 place-items-center rounded-xl ${online ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}><Server className="h-6 w-6" /></span><div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{server.name}</h2><Badge tone={online ? "success" : "danger"}>{online ? "آنلاین" : "آفلاین"}</Badge></div><p dir="ltr" className="mt-1 text-left font-mono text-[10px] text-muted-foreground">{server.host || "no-host"}:{server.port} · {server.tokenPrefix}…</p></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => rotate(server)}><RefreshCcw className="h-3.5 w-3.5" /> تعویض توکن</Button></div></div>
        <div className="grid grid-cols-2 gap-3 border-t border-border bg-background/30 p-4 text-center text-[10px] sm:grid-cols-4"><div><p className="text-muted-foreground">بازیکنان آنلاین</p><p className="mt-1 font-bold">{status?.playerCount ?? server.playerCount} / {status?.maxPlayers ?? server.maxPlayers}</p></div><div><p className="text-muted-foreground">بازیکنان ثبت‌شده</p><p className="mt-1 font-bold">{formatNumber(server._count.players)}</p></div><div><p className="text-muted-foreground">تحویل‌ها</p><p className="mt-1 font-bold">{formatNumber(server._count.deliveries)}</p></div><div><p className="text-muted-foreground">آخرین ارتباط</p><p className="mt-1 font-bold">{formatDate(lastSeen)}</p></div></div>
        <div className="border-t border-border p-4"><div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[10px]"><span className="text-muted-foreground">نسخه: <span dir="ltr" className="font-mono text-foreground">{server.version || "—"}</span></span><span className="text-muted-foreground">در صف تحویل: <span className="font-bold text-foreground">{formatNumber(status?.queuedDeliveries ?? 0)}</span></span><span className="text-muted-foreground">در صف دستور: <span className="font-bold text-foreground">{formatNumber(status?.queuedCommands ?? 0)}</span></span><span className={`flex items-center gap-1.5 ${online ? "text-success" : "text-muted-foreground"}`}><span className={`h-1.5 w-1.5 rounded-full ${online ? "animate-pulse bg-success" : "bg-muted-foreground/50"}`} /> {online ? "اتصال زنده" : "در انتظار اتصال"}</span></div>{server.plugins.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{server.plugins.slice(0, 20).map((plugin) => <Badge key={plugin} tone="muted">{plugin}</Badge>)}</div>}</div>
      </Card>})}{servers.length === 0 && <Card className="p-12 text-center text-sm text-muted-foreground"><PlugZap className="mx-auto mb-3 h-8 w-8" /> هنوز سروری ثبت نشده است.</Card>}</div>
      <div className="space-y-5">
        <Card className="p-5"><h2 className="flex items-center gap-2 font-bold"><Plus className="h-5 w-5 text-primary" /> افزودن سرور</h2><form onSubmit={create} className="mt-4 space-y-3"><div><Label>نام سرور</Label><Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Apex Survival" /></div><div><Label>هاست / IP (اختیاری)</Label><Input dir="ltr" value={host} onChange={(e) => setHost(e.target.value)} className="text-left font-mono" placeholder="play.example.ir" /></div><div><Label>پورت</Label><Input dir="ltr" type="number" value={port} onChange={(e) => setPort(Number(e.target.value))} className="text-left font-mono" /></div><Button className="w-full" loading={loading}>ساخت سرور و توکن</Button></form></Card>
        <Card className="p-5"><h2 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-5 w-5 text-success" /> امنیت اتصال</h2><ul className="mt-4 space-y-3 text-[11px] leading-6 text-muted-foreground"><li>• توکن فقط یک بار نمایش داده می‌شود و در دیتابیس Hash می‌شود.</li><li>• پلاگین با HTTPS خروجی وصل می‌شود؛ نیازی به باز کردن پورت ماینکرفت نیست.</li><li>• هر دستور و تحویل در Audit Log و وضعیت Delivery ثبت می‌شود.</li><li>• در صورت لو رفتن توکن، فوراً آن را تعویض کنید.</li></ul></Card>
      </div>
    </div>

    {token && <div className="fixed inset-0 z-[90] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"><Card className="w-full max-w-xl p-6"><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-xl bg-success/10 text-success"><KeyRound className="h-6 w-6" /></span><div><h2 className="font-black">توکن {token.serverName} ساخته شد</h2><p className="mt-1 text-xs text-warning">این توکن دیگر نمایش داده نمی‌شود؛ همین حالا ذخیره‌اش کن.</p></div></div>
      <div className="mt-5"><Label>توکن اتصال</Label><code dir="ltr" className="block break-all rounded-xl border border-primary/30 bg-primary/5 p-4 text-left font-mono text-xs text-primary">{token.value}</code></div>
      <div className="mt-4"><Label>محتوای config.yml پلاگین</Label><pre dir="ltr" className="overflow-x-auto rounded-xl border border-border bg-background p-4 text-left font-mono text-[11px] leading-6 text-muted-foreground">{config}</pre></div>
      <div className="mt-5 flex gap-2"><Button onClick={copyConfig} className="flex-1">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "کپی شد" : "کپی تنظیمات"}</Button><Button variant="outline" onClick={() => setToken(null)}>بستن</Button></div>
    </Card></div>}
  </div>;
}
