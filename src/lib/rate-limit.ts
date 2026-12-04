import { prisma } from "./prisma";

/**
 * محدودسازی نرخ درخواست — برای سایت واقعی لازم است ( brute force رمز،
 * ساخت سفارش تکراری، اسپم تیکت، درخواست‌های پلاگین).
 *
 * پیاده‌سازی: پنجره زمانی ثابت در حافظه‌ی پروسه + ذخیره در دیتابیس برای
 * مسیرهای حساس (login) تا با ری‌استارت صفر نشود.
 *
 * نکته: روی Render یک نمونه داری، پس حافظه‌ی پروسه کافی است؛ برای چند-نمونه‌ای
 * همین API را با Redis عوض کن (امضای توابع ثابت است).
 */

type Bucket = { count: number; resetAt: number };

const globalForLimit = globalThis as unknown as { buckets?: Map<string, Bucket> };
const buckets = globalForLimit.buckets ?? new Map<string, Bucket>();
globalForLimit.buckets = buckets;

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  retryAfterSeconds: number;
  limit: number;
};

export function rateLimit(key: string, limit: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfterSeconds: 0, limit };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
      limit
    };
  }
  return { success: true, remaining: limit - bucket.count, retryAfterSeconds: 0, limit };
}

/** پاک‌سازی دوره‌ای باکت‌های منقضی تا حافظه رشد نکند */
export function sweepBuckets() {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimitHeaders(result: RateLimitResult) {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    ...(result.success ? {} : { "Retry-After": String(result.retryAfterSeconds) })
  };
}

/**
 * نسخه دیتابیسی برای ورود: تعداد تلاش ناموفق هر ایمیل/IP در ۱۵ دقیقه گذشته.
 * چون در دیتابیس نگه داشته می‌شود، ری‌استارت سرور آن را پاک نمی‌کند.
 */
export async function loginThrottle(email: string, ip: string, limit = 8, windowMinutes = 15) {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000);
  const attempts = await prisma.auditLog.count({
    where: {
      action: "auth.login_failed",
      createdAt: { gte: since },
      OR: [
        { metadata: { contains: `"email":"${email.toLowerCase()}"` } },
        { ip }
      ]
    }
  }).catch(() => 0);

  return { blocked: attempts >= limit, attempts, limit };
}

export async function recordFailedLogin(email: string, ip: string) {
  await prisma.auditLog.create({
    data: {
      action: "auth.login_failed",
      entity: "User",
      entityId: null,
      ip,
      metadata: JSON.stringify({ email: email.toLowerCase() })
    }
  }).catch(() => null);
}
