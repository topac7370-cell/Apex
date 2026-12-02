"use client";

import { useEffect, useState } from "react";
import { ExternalLink, MonitorSmartphone } from "lucide-react";

/**
 * وقتی سایت داخل iframe پیش‌نمایش باز شده باشد، مرورگر کوکی‌ها را در iframe
 * ذخیره نمی‌کند و ورود نیمه‌کاره می‌ماند. این بنر فقط در همان حالت نمایش داده
 * می‌شود و کاربر را به تب مستقل با همان آدرس می‌برد.
 */
export function EmbedAuthNotice({ className = "" }: { className?: string }) {
  const [embedded, setEmbedded] = useState(false);

  useEffect(() => {
    try {
      setEmbedded(window.self !== window.top);
    } catch {
      setEmbedded(true);
    }
  }, []);

  if (!embedded) return null;

  const openStandalone = () => {
    window.open(window.location.href, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={`rounded-xl border border-warning/30 bg-warning/10 p-3 text-[11px] leading-6 text-warning ${className}`}>
      <div className="flex items-start gap-2">
        <MonitorSmartphone className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-bold">برای ورود، سایت را در تب مستقل باز کن</p>
          <p className="mt-1 text-[10px] text-warning/90">
            پیش‌نمایش داخل iframe است و مرورگر اجازه ذخیره کوکی نشست را نمی‌دهد؛ در تب جدید ورود کامل انجام می‌شود.
          </p>
          <button
            type="button"
            onClick={openStandalone}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-warning px-2.5 py-1.5 text-[10px] font-bold text-slate-950 transition hover:brightness-110"
          >
            <ExternalLink className="h-3 w-3" /> باز کردن در تب جدید
          </button>
        </div>
      </div>
    </div>
  );
}
