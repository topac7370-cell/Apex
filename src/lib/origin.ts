/**
 * تشخیص آدرس عمومی سایت.
 *
 * چرا لازم است: اگر `NEXTAUTH_URL` روی `http://localhost:3000` باشد (مثل محیط
 * پیش‌نمایش یا اجرای پشت پروکسی)، NextAuth بعد از ورود کاربر را به `localhost`
 * ریدایرکت می‌کند؛ در مرورگر کاربر این آدرس یا باز نمی‌شود یا صفحه‌ی دیگری است
 * و نتیجه‌اش همان «خوش برگشتی ولی وارد نشد» است.
 *
 * سیاست:
 * 1) اگر `NEXTAUTH_URL` یک دامنه‌ی واقعی (غیر localhost) باشد، همان استفاده می‌شود.
 * 2) در غیر این صورت از هدرهای پروکسی (x-forwarded-host / host) استفاده می‌شود
 *    تا لاگین روی همان originی که کاربر در آن است کامل شود.
 */
export function resolveOrigin(headers?: Headers): string {
  const configured = process.env.NEXTAUTH_URL?.trim();
  const isConfiguredReal = Boolean(configured) && !/localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(configured!);
  if (isConfiguredReal) return configured!.replace(/\/+$/, "");

  if (headers) {
    const host = firstHeader(headers, "x-forwarded-host") || firstHeader(headers, "host");
    if (host) {
      const proto = firstHeader(headers, "x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
      return `${proto.split(",")[0].trim()}://${host.split(",")[0].trim()}`;
    }
  }

  return (configured || "http://localhost:3000").replace(/\/+$/, "");
}

function firstHeader(headers: Headers, name: string) {
  const value = headers.get(name);
  return value ? value.split(",")[0].trim() : "";
}
