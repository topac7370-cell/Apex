import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatToman(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function parseJsonArray<T = string>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function normalizePersian(value: string) {
  return normalizeDigits(value)
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآ]/g, "ا")
    .replace(/[ۀة]/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[؟?.,!،؛:;"'()\[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}

export function fillCommand(
  command: string,
  values: {
    player: string;
    uuid?: string | null;
    order: string;
    product: string;
    quantity: number;
    duration?: string | null;
    expiry?: number | null;
    group?: string | null;
  }
) {
  return command
    .replaceAll("{player}", values.player)
    .replaceAll("{username}", values.player)
    .replaceAll("{uuid}", values.uuid ?? "")
    .replaceAll("{order}", values.order)
    .replaceAll("{product}", values.product)
    .replaceAll("{quantity}", String(values.quantity))
    .replaceAll("{duration}", values.duration ?? "perm")
    .replaceAll("{expiry}", values.expiry ? String(values.expiry) : "")
    .replaceAll("{group}", values.group ?? values.product);
}

/**
 * آدرس مطلق بر اساس origin واقعی درخواست.
 *
 * نکته مهم برای Render: متغیرهای `NEXT_PUBLIC_*` در زمان build داخل کد پخته
 * می‌شوند و اگر آدرس دامنه بعد از بیلد ست شود، ریدایرکت‌ها به localhost می‌روند.
 * پس اولویت با هدرهای پروکسی است.
 */
export function absoluteUrl(path: string, request?: Request) {
  const target = path.startsWith("/") ? path : `/${path}`;
  const headers = request?.headers;
  if (headers) {
    const host = (headers.get("x-forwarded-host") || headers.get("host") || "").split(",")[0].trim();
    if (host && !/^localhost|^127\.|^0\.0\.0\.0/.test(host)) {
      const proto = (headers.get("x-forwarded-proto") || "https").split(",")[0].trim();
      return `${proto.startsWith("https") ? "https" : "http"}://${host}${target}`;
    }
  }
  const configured = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
  const isConfiguredReal = configured && !/localhost|127\.0\.0\.1/.test(configured);
  const base = (isConfiguredReal ? configured : process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}${target}`;
}

export function getClientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}
