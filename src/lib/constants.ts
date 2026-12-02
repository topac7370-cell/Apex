export const ROLES = ["USER", "SUPPORT", "ADMIN", "DEVELOPER", "OWNER", "FOUNDER"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  USER: "بازیکن",
  SUPPORT: "پشتیبانی",
  ADMIN: "ادمین",
  DEVELOPER: "دولوپر",
  OWNER: "اونر",
  FOUNDER: "فاندر"
};

export const ADMIN_ROLES = ["ADMIN", "DEVELOPER", "OWNER", "FOUNDER"];
export const SUPPORT_ROLES = ["SUPPORT", "ADMIN", "DEVELOPER", "OWNER", "FOUNDER"];
export const DEVELOPER_ROLES = ["DEVELOPER", "OWNER", "FOUNDER"];
export const DISCOUNT_ROLES = ["DEVELOPER", "OWNER", "FOUNDER"];
export const OWNER_ROLES = ["OWNER", "FOUNDER"];

export function hasRole(role: string | undefined | null, allowed: readonly string[]) {
  return Boolean(role && allowed.includes(role));
}

export const ORDER_STATUS: Record<string, { label: string; tone: string }> = {
  PENDING: { label: "در انتظار پرداخت", tone: "warning" },
  PAID: { label: "پرداخت شده", tone: "success" },
  PROCESSING: { label: "در حال ارسال", tone: "primary" },
  COMPLETED: { label: "تحویل شده", tone: "success" },
  FAILED: { label: "ناموفق", tone: "danger" },
  CANCELLED: { label: "لغو شده", tone: "muted" },
  REFUNDED: { label: "مسترد شده", tone: "muted" }
};

export const DELIVERY_STATUS: Record<string, string> = {
  QUEUED: "در صف",
  SENT: "ارسال به سرور",
  EXECUTED: "اجرا شده",
  FAILED: "خطا"
};

export type ThemeSettings = {
  siteName: string;
  serverIp: string;
  primary: string;
  accent: string;
  background: string;
  card: string;
  foreground: string;
  mutedForeground: string;
  border: string;
  radius: number;
  fontScale: number;
  animations: boolean;
  glass: boolean;
  announcement: string;
  heroTitle: string;
  heroSubtitle: string;
};

export const DEFAULT_THEME: ThemeSettings = {
  siteName: "APEX",
  serverIp: "play.apex-mc.ir",
  primary: "152 76% 47%",
  accent: "265 89% 66%",
  background: "224 38% 7%",
  card: "224 32% 10%",
  foreground: "210 40% 98%",
  mutedForeground: "216 16% 65%",
  border: "222 24% 20%",
  radius: 16,
  fontScale: 100,
  animations: true,
  glass: true,
  announcement: "فصل سوم Apex آغاز شد — تخفیف ویژه رنک‌ها تا پایان هفته",
  heroTitle: "قدرتتو به رخ بکش.",
  heroSubtitle: "رنک و آیتم مورد علاقت رو بگیر، چند ثانیه بعد داخل سرور تحویلت می‌گیریم."
};

export const PRODUCT_TYPES = [
  { value: "RANK", label: "رنک" },
  { value: "ITEM", label: "آیتم" },
  { value: "COIN", label: "سکه" },
  { value: "KEY", label: "کلید" },
  { value: "OTHER", label: "سایر" }
];
