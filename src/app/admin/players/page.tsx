import Link from "next/link";
import { Search, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDate, formatNumber } from "@/lib/utils";

export const metadata = { title: "بازیکنان سرور" };
export const dynamic = "force-dynamic";

export default async function AdminPlayersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const players = await prisma.playerSeen.findMany({
    where: params.q ? { name: { contains: params.q } } : {},
    include: { server: true },
    orderBy: { lastSeenAt: "desc" },
    take: 200
  });
  const users = await prisma.user.findMany({
    where: { minecraftUuid: { in: players.map((player) => player.uuid) } },
    select: { minecraftUuid: true, name: true, email: true }
  });
  const userMap = new Map(users.map((user) => [user.minecraftUuid, user]));

  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black">بازیکنان سرور</h1><p className="mt-2 text-sm text-muted-foreground">تمام بازیکنانی که پلاگین ورودشان را ثبت کرده، همراه با وضعیت اتصال به حساب سایت.</p></div><Badge tone="primary"><Users className="h-3.5 w-3.5" /> {formatNumber(players.length)} نتیجه</Badge></div>
    <Card className="p-4"><form className="flex gap-2"><div className="relative flex-1"><Search className="absolute right-3.5 top-3.5 h-4 w-4 text-muted-foreground" /><Input name="q" defaultValue={params.q} dir="ltr" className="pr-10 text-left font-mono" placeholder="Search player name..." /></div><Button variant="secondary">جستجو</Button>{params.q && <Link href="/admin/players"><Button variant="ghost">حذف فیلتر</Button></Link>}</form></Card>
    <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-right text-xs"><thead className="border-b border-border bg-background/30 text-muted-foreground"><tr className="[&_th]:px-4 [&_th]:py-3 [&_th]:font-medium"><th>یوزرنیم</th><th>UUID</th><th>سرور</th><th>اولین / آخرین ورود</th><th>حساب سایت</th><th>وضعیت</th></tr></thead><tbody className="divide-y divide-border">{players.map((player) => { const linked = userMap.get(player.uuid); const online = Date.now() - player.lastSeenAt.getTime() < 120000; return <tr key={player.id} className="hover:bg-white/[.02]"><td className="px-4 py-3"><div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${online ? "bg-success" : "bg-muted-foreground/40"}`} /><code dir="ltr" className="font-bold">{player.name}</code></div></td><td className="px-4 py-3"><code dir="ltr" className="text-[9px] text-muted-foreground">{player.uuid}</code></td><td className="px-4 py-3">{player.server.name}</td><td className="px-4 py-3 text-[10px] text-muted-foreground"><p>{formatDate(player.firstSeenAt)}</p><p className="mt-1">{formatDate(player.lastSeenAt)}</p></td><td className="px-4 py-3">{linked ? <div><p className="font-bold">{linked.name}</p><p dir="ltr" className="mt-0.5 text-left text-[9px] text-muted-foreground">{linked.email}</p></div> : <span className="text-muted-foreground">متصل نشده</span>}</td><td className="px-4 py-3"><Badge tone={linked ? "success" : "muted"}>{linked ? "متصل" : "مهمان"}</Badge></td></tr>; })}</tbody></table>{!players.length && <div className="p-12 text-center text-sm text-muted-foreground"><Users className="mx-auto mb-3 h-8 w-8" /> بازیکنی پیدا نشد. بعد از اتصال پلاگین، ورود بازیکنان ثبت می‌شود.</div>}</div></Card>
  </div>;
}
