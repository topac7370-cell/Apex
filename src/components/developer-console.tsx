"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, Boxes, CheckCircle2, Clock3, Code2, PlugZap, RefreshCcw, Server, Terminal, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input, Select } from "./ui/input";
import { formatDate } from "@/lib/utils";

type ServerItem = { id: string; name: string; online: boolean; lastSeenAt: string | null; version: string | null; plugins: string[]; playerCount: number; maxPlayers: number };
type Job = { id: string; command: string; status: string; output: string | null; createdAt: string; executedAt: string | null; requestedBy: { name: string | null; email: string } | null };

export function DeveloperConsole({ servers }: { servers: ServerItem[] }) {
  const [serverId, setServerId] = useState(servers[0]?.id || "");
  const [command, setCommand] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const server = servers.find((item) => item.id === serverId);

  async function loadJobs() {
    if (!serverId) return;
    const response = await fetch(`/api/developer/jobs?serverId=${serverId}`, { cache: "no-store" });
    const data = await response.json();
    if (response.ok) setJobs(data.jobs);
  }
  useEffect(() => { setJobs([]); loadJobs(); const timer = setInterval(loadJobs, 2500); return () => clearInterval(timer); }, [serverId]);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [jobs.length]);

  async function execute(value = command) {
    const clean = value.trim();
    if (!clean || !serverId) return;
    setLoading(true);
    const response = await fetch("/api/developer/commands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ serverId, command: clean }) });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "ارسال دستور انجام نشد");
    setCommand("");
    toast.success("دستور در صف اجرا قرار گرفت");
    loadJobs();
  }

  return <div className="mx-auto max-w-7xl space-y-6">
    <div className="relative overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-l from-accent/15 via-card to-primary/10 p-6"><div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl" /><div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><Badge tone="primary"><Code2 className="h-3.5 w-3.5" /> DEVELOPER CONSOLE</Badge><h1 className="mt-3 text-2xl font-black">پنل اختصاصی دولوپر</h1><p className="mt-2 text-sm text-muted-foreground">کنسول زنده، پلاگین‌ها، صف دستورها و ابزارهای فنی اتصال سایت به ماینکرفت.</p></div><div className="flex gap-2"><Link href="/admin/servers"><Button variant="outline" size="sm"><PlugZap className="h-4 w-4" /> سرورها</Button></Link><Link href="/admin/players"><Button variant="outline" size="sm"><Users className="h-4 w-4" /> بازیکنان</Button></Link></div></div></div>

    <div className="grid gap-5 xl:grid-cols-[1fr_330px]">
      <div className="space-y-5">
        <Card className="overflow-hidden"><div className="flex flex-col gap-3 border-b border-border bg-background/40 p-4 sm:flex-row sm:items-center"><div className="flex items-center gap-2"><Terminal className="h-5 w-5 text-primary" /><h2 className="font-bold">کنسول سرور</h2></div><div className="sm:mr-auto sm:w-64"><Select value={serverId} onChange={(e) => setServerId(e.target.value)}>{servers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></div></div>
          <div className="flex items-center gap-2 border-b border-warning/20 bg-warning/5 px-4 py-2.5 text-[10px] leading-5 text-warning"><AlertTriangle className="h-4 w-4 shrink-0" /> دستورها با دسترسی کامل Console روی سرور اجرا می‌شوند. دستور ناشناس یا مخرب وارد نکن؛ همه موارد Audit می‌شوند.</div>
          <div className="h-[390px] space-y-3 overflow-y-auto bg-[#070b13] p-4 font-mono text-xs" dir="ltr">{jobs.length === 0 && <div className="grid h-full place-items-center text-center text-muted-foreground"><div><Terminal className="mx-auto mb-3 h-8 w-8 opacity-40" /><p>No commands yet. Type a command below.</p></div></div>}{[...jobs].reverse().map((job) => <div key={job.id} className="rounded-lg border border-white/5 bg-white/[.025] p-3"><div className="flex items-center gap-2"><span className="text-success">apex@console:~$</span><span className="flex-1 break-all text-white">{job.command}</span>{job.status === "EXECUTED" ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> : job.status === "FAILED" ? <XCircle className="h-3.5 w-3.5 text-danger" /> : <Clock3 className="h-3.5 w-3.5 animate-pulse text-warning" />}</div>{job.output && <pre className="mt-2 whitespace-pre-wrap break-words border-t border-white/5 pt-2 text-[10px] leading-5 text-slate-400">{job.output}</pre>}<div className="mt-2 flex justify-between text-[9px] text-slate-600"><span>{job.requestedBy?.name || job.requestedBy?.email || "system"}</span><span>{job.status} · {formatDate(job.createdAt)}</span></div></div>)}<div ref={endRef} /></div>
          <div className="border-t border-border p-4"><div className="mb-3 flex flex-wrap gap-2">{["list", "plugins", "version", "save-all", "say Server maintenance in 5 minutes"].map((item) => <button key={item} onClick={() => execute(item)} className="rounded-md border border-border bg-background/50 px-2.5 py-1 font-mono text-[9px] text-muted-foreground transition hover:border-primary/50 hover:text-primary" dir="ltr">{item}</button>)}</div><div className="flex gap-2" dir="ltr"><span className="flex h-11 items-center text-sm font-bold text-success">$</span><Input value={command} onChange={(e) => setCommand(e.target.value)} onKeyDown={(e) => e.key === "Enter" && execute()} className="text-left font-mono" placeholder="Enter a console command..." /><Button onClick={() => execute()} loading={loading} disabled={!command.trim() || !serverId}>Execute</Button></div></div>
        </Card>
        <Card className="p-5"><h2 className="flex items-center gap-2 font-bold"><PlugZap className="h-5 w-5 text-primary" /> API پلاگین</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{[{ method: "POST", path: "/api/plugin/poll", desc: "Heartbeat، بازیکنان آنلاین و دریافت صف دستورها" }, { method: "POST", path: "/api/plugin/ack", desc: "اعلام نتیجه اجرا یا خطای تحویل" }, { method: "POST", path: "/api/plugin/player-seen", desc: "ثبت ورود بازیکنان جدید و قبلی" }, { method: "POST", path: "/api/plugin/verify-link", desc: "تأیید مالکیت اکانت با کد داخل بازی" }].map((endpoint) => <div key={endpoint.path} className="rounded-xl border border-border bg-background/40 p-3"><div className="flex items-center gap-2"><Badge tone="success">{endpoint.method}</Badge><code dir="ltr" className="text-[10px] text-primary">{endpoint.path}</code></div><p className="mt-2 text-[10px] leading-5 text-muted-foreground">{endpoint.desc}</p></div>)}</div><p className="mt-4 text-[10px] leading-5 text-muted-foreground">تمام endpoint ها با Header زیر احراز می‌شوند: <code dir="ltr" className="text-primary">Authorization: Bearer &lt;plugin-token&gt;</code></p></Card>
      </div>
      <div className="space-y-5">
        <Card className="p-5"><h2 className="flex items-center gap-2 font-bold"><Server className="h-5 w-5 text-primary" /> وضعیت سرور</h2>{server ? <div className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><span className="text-muted-foreground">وضعیت</span><Badge tone={server.online && server.lastSeenAt && Date.now() - new Date(server.lastSeenAt).getTime() < 120000 ? "success" : "danger"}>{server.online && server.lastSeenAt && Date.now() - new Date(server.lastSeenAt).getTime() < 120000 ? "متصل" : "قطع"}</Badge></div><div className="flex justify-between"><span className="text-muted-foreground">بازیکنان</span><span>{server.playerCount} / {server.maxPlayers}</span></div><div className="flex justify-between"><span className="text-muted-foreground">نسخه</span><span dir="ltr">{server.version || "—"}</span></div><div className="flex justify-between"><span className="text-muted-foreground">آخرین Heartbeat</span><span>{formatDate(server.lastSeenAt)}</span></div></div> : <p className="mt-4 text-xs text-muted-foreground">سروری انتخاب نشده است.</p>}</Card>
        <Card className="p-5"><h2 className="flex items-center gap-2 font-bold"><Boxes className="h-5 w-5 text-primary" /> پلاگین‌های نصب‌شده</h2><div className="mt-4 flex max-h-64 flex-wrap gap-1.5 overflow-y-auto">{server?.plugins.length ? server.plugins.map((plugin) => <Badge key={plugin} tone="muted">{plugin}</Badge>) : <p className="text-xs leading-6 text-muted-foreground">بعد از اولین Heartbeat پلاگین، فهرست Plugin ها اینجا نمایش داده می‌شود.</p>}</div></Card>
        <Card className="p-5"><h2 className="font-bold">دسترسی سریع فنی</h2><div className="mt-4 space-y-2"><Link href="/admin/orders?status=FAILED" className="flex items-center justify-between rounded-lg border border-border p-3 text-xs hover:border-primary/40"><span>تحویل‌های ناموفق</span><ArrowLeft className="h-3.5 w-3.5" /></Link><Link href="/admin/audit" className="flex items-center justify-between rounded-lg border border-border p-3 text-xs hover:border-primary/40"><span>Audit Log</span><ArrowLeft className="h-3.5 w-3.5" /></Link><Link href="/admin/servers" className="flex items-center justify-between rounded-lg border border-border p-3 text-xs hover:border-primary/40"><span>توکن و تنظیمات پلاگین</span><ArrowLeft className="h-3.5 w-3.5" /></Link></div></Card>
      </div>
    </div>
  </div>;
}
