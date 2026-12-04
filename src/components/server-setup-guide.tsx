"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Crown, Server, Terminal, Zap } from "lucide-react";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { formatNumber } from "@/lib/utils";

type Rank = { slug: string; name: string; durationDays: number | null; price: number };
type ServerItem = { id: string; name: string; tokenPrefix: string; online: boolean; lastSeenAt: string | null };

/** گروه‌های LuckPerms با وزن و کد رنگ پیشنهادی */
const groupColors: Record<string, string> = {
  vip: "a",
  vipplus: "b",
  mvp: "d",
  legend: "6"
};

function CopyBlock({ title, code, hint }: { title: string; code: string; hint?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-border bg-background/60">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div>
          <p className="text-xs font-bold">{title}</p>
          {hint && <p className="mt-0.5 text-[10px] text-muted-foreground">{hint}</p>}
        </div>
        <Button
          variant="ghost" size="sm"
          onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "کپی شد" : "کپی"}
        </Button>
      </div>
      <pre dir="ltr" className="overflow-x-auto p-3 text-left font-mono text-[11px] leading-6 text-muted-foreground">{code}</pre>
    </div>
  );
}

export function ServerSetupGuide({ ranks, servers }: { ranks: Rank[]; servers: ServerItem[] }) {
  const [serverId, setServerId] = useState(servers[0]?.id ?? "");
  const selected = servers.find((server) => server.id === serverId);

  const groupCommands = useMemo(
    () => ranks.map((rank, index) => {
      const group = rank.slug.replace(/[^a-z0-9_-]/gi, "");
      const color = groupColors[group] ?? "f";
      return [
        `lp creategroup ${group}`,
        `lp group ${group} setweight ${(ranks.length - index) * 10}`,
        `lp group ${group} meta setprefix 100 "&${color}[${rank.name.replace(/^رنک\s*/, "")}] &${color}"`,
        `lp group ${group} meta setsuffix 100 ""`
      ].join("\n");
    }).join("\n\n"),
    [ranks]
  );

  const ladderCommands = useMemo(() => ranks.slice(1).map((rank, index) => {
    const child = rank.slug.replace(/[^a-z0-9_-]/gi, "");
    const parent = ranks[index].slug.replace(/[^a-z0-9_-]/gi, "");
    return `lp group ${child} parent add ${parent}`;
  }).join("\n"), [ranks]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black">راه‌اندازی سرور و پلاگین</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          هر چیزی که برای اتصال سرور ماینکرفت به سایت لازم است، مرحله‌به‌مرحله. دستورهای LuckPerms آماده کپی هستند.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { step: "۱", title: "پلاگین را نصب کن", desc: "فایل ApexBridge.jar را در پوشه plugins سرور بگذار و سرور را ری‌استارت کن.", icon: Zap },
          { step: "۲", title: "توکن را وصل کن", desc: "در «سرورها و پلاگین» توکن بساز و در config.yml پلاگین قرار بده.", icon: Server },
          { step: "۳", title: "گروه‌ها را بساز", desc: "دستورهای LuckPerms پایین را یک‌بار در کنسول سرور اجرا کن.", icon: Crown }
        ].map((item) => (
          <Card key={item.step} className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><item.icon className="h-4 w-4" /></span>
              <div><p className="text-[10px] text-muted-foreground">مرحله {item.step}</p><h3 className="text-sm font-bold">{item.title}</h3></div>
            </div>
            <p className="mt-3 text-[11px] leading-6 text-muted-foreground">{item.desc}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 font-bold"><Terminal className="h-5 w-5 text-primary" /> دستورهای LuckPerms (کنسول)</h2>
          <select
            value={serverId}
            onChange={(event) => setServerId(event.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs"
          >
            {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
          </select>
        </div>

        {selected && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <Badge tone={selected.online && selected.lastSeenAt && Date.now() - new Date(selected.lastSeenAt).getTime() < 60_000 ? "success" : "danger"}>
              {selected.online ? "آنلاین" : "آفلاین"}
            </Badge>
            <span>توکن: <code dir="ltr" className="font-mono">{selected.tokenPrefix}…</code></span>
            <span>آخرین ارتباط: {selected.lastSeenAt ? new Date(selected.lastSeenAt).toLocaleString("fa-IR") : "—"}</span>
          </div>
        )}

        <div className="mt-4 grid gap-3">
          <CopyBlock
            title="۱) ساخت گروه رنک‌ها با وزن و پیشوند"
            hint="بدون اسلش، در کنسول سرور یا تب Console. یک‌بار اجرا کافی است."
            code={groupCommands || "هنوز محصول رنکی در فروشگاه نداری."}
          />
          {ladderCommands && (
            <CopyBlock
              title="۲) زنجیره وراثت رنک‌ها (اختیاری)"
              hint="هر رنک، امکانات رنک پایین‌تر را هم می‌گیرد."
              code={ladderCommands}
            />
          )}
          <CopyBlock
            title="۳) تست دستی تحویل"
            hint="بعد از اجرا، بازیکن باید رنک را داشته باشد؛ اگر خطا داد، لاگ کنسول را ببین."
            code={ranks.length ? `lp user YourPlayer parent addtemp ${ranks[0].slug} ${ranks[0].durationDays ?? 30}d accumulate\nlp user YourPlayer parent info` : "lp user YourPlayer parent info"}
          />
        </div>
        <p className="mt-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-[11px] leading-6 text-warning">
          توجه: دستورهای تحویل سایت به‌صورت <code dir="ltr">lp user &lt;player&gt; parent addtemp &lt;group&gt; {ranks[0]?.durationDays ?? 30}d</code> هستند؛
          پس نام گروه‌ها باید دقیقاً با اسلاگ محصول یکی باشد (مثلاً <code dir="ltr">vip</code> و <code dir="ltr">mvp</code>).
        </p>
      </Card>

      <Card className="p-5">
        <h2 className="font-bold">آیا دستورهای فروشگاه درست اجرا می‌شوند؟</h2>
        <p className="mt-2 text-[11px] leading-6 text-muted-foreground">
          هر محصول در پنل «محصولات» فهرست دستورهای خودش را دارد. تحویل بعد از پرداخت، دستورها را روی Console اجرا می‌کند و
          نتیجه را گزارش می‌دهد. اگر دستور اشتباه باشد، سفارش در وضعیت «ناموفق» می‌ماند و در «صف تحویل» می‌توانی دوباره بفرستی.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {ranks.map((rank) => (
            <div key={rank.slug} className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-3 py-2 text-[11px]">
              <span className="font-bold">{rank.name}</span>
              <code dir="ltr" className="font-mono text-muted-foreground">
                lp user name parent addtemp {rank.slug} {rank.durationDays ?? 30}d accumulate
              </code>
            </div>
          ))}
          {!ranks.length && <p className="text-xs text-muted-foreground">محصول رنکی تعریف نشده است.</p>}
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          تعداد رنک‌های فعال: {formatNumber(ranks.length)}
        </p>
      </Card>
    </div>
  );
}
