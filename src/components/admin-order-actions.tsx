"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";

export function RetryDeliveryButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function retry() {
    setLoading(true);
    const response = await fetch(`/api/admin/deliveries/${id}/retry`, { method: "POST" });
    setLoading(false);
    if (!response.ok) return toast.error("ارسال مجدد انجام نشد");
    toast.success("تحویل در صف ارسال مجدد قرار گرفت");
    router.refresh();
  }
  return <Button size="sm" variant="outline" onClick={retry} loading={loading}><RefreshCcw className="h-3.5 w-3.5" /> ارسال مجدد</Button>;
}
