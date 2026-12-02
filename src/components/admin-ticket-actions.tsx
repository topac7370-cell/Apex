"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Select } from "./ui/input";

export function TicketStatusActions({ ticketId, status, priority }: { ticketId: string; status: string; priority: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function update(body: Record<string, string>) {
    setLoading(true);
    const response = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    setLoading(false);
    if (!response.ok) return toast.error("به‌روزرسانی انجام نشد");
    toast.success("تیکت به‌روز شد");
    router.refresh();
  }
  return <div className="flex flex-wrap items-center gap-2"><Select value={priority} onChange={(e) => update({ priority: e.target.value })} className="h-9 w-28 text-xs"><option value="LOW">اولویت کم</option><option value="NORMAL">معمولی</option><option value="HIGH">فوری</option></Select>{status !== "CLOSED" ? <Button size="sm" variant="outline" loading={loading} onClick={() => update({ status: "CLOSED" })}><CheckCircle2 className="h-3.5 w-3.5" /> بستن تیکت</Button> : <Button size="sm" variant="outline" loading={loading} onClick={() => update({ status: "OPEN" })}><RotateCcw className="h-3.5 w-3.5" /> باز کردن مجدد</Button>}</div>;
}
