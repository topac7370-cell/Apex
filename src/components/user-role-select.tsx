"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Select } from "./ui/input";
import { ROLE_LABELS, ROLES } from "@/lib/constants";

export function UserRoleSelect({ userId, role, disabled }: { userId: string; role: string; disabled?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function change(next: string) {
    if (next === role) return;
    if (!confirm(`نقش کاربر به «${ROLE_LABELS[next]}» تغییر کند؟`)) return;
    setLoading(true);
    const response = await fetch(`/api/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: next })
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error || "تغییر نقش انجام نشد");
    toast.success("نقش کاربر تغییر کرد");
    router.refresh();
  }
  return <Select value={role} disabled={disabled || loading} onChange={(e) => change(e.target.value)} className="h-9 min-w-32 text-xs">{ROLES.map((item) => <option key={item} value={item}>{ROLE_LABELS[item]}</option>)}</Select>;
}
