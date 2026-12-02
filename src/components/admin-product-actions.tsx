"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  async function remove() {
    if (!confirm("محصول حذف شود؟")) return;
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) return toast.error(data.error || "حذف انجام نشد");
    toast.success("محصول حذف شد");
    router.refresh();
  }
  return <button onClick={remove} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:border-danger/50 hover:text-danger" title="حذف"><Trash2 className="h-3.5 w-3.5" /></button>;
}
