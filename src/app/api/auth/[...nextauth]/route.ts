import NextAuth from "next-auth";
import { NextRequest } from "next/server";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

type Handler = (request: NextRequest, context: { params: Promise<{ nextauth: string[] }> }) => Promise<Response>;

/**
 * NextAuth آدرس ریدایرکت‌هایش را از `NEXTAUTH_URL` می‌سازد. اگر آن مقدار روی
 * localhost تنظیم شده باشد ولی کاربر از طریق دامنه‌ی دیگر (یا پیش‌نمایش) وارد شود،
 * بعد از لاگین به localhost می‌رود و عملاً «وارد نشده» است.
 *
 * اینجا هدرهای پروکسی را به NextAuth می‌دهیم تا origin واقعی درخواست را بشناسد.
 */
function withProxyOrigin(request: NextRequest): NextRequest {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return request;
  const proto = request.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const url = new URL(request.url);
  url.protocol = proto.startsWith("https") ? "https:" : "http:";
  url.host = host;
  const headers = new Headers(request.headers);
  const forwardedUrl = url.toString();
  if (!headers.get("x-forwarded-host")) headers.set("x-forwarded-host", host);
  if (!headers.get("x-forwarded-proto")) headers.set("x-forwarded-proto", proto);
  headers.set("x-auth-return-redirect", forwardedUrl);
  return new NextRequest(forwardedUrl, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    signal: request.signal ?? undefined
  } as ConstructorParameters<typeof NextRequest>[1]);
}

async function wrapped(request: NextRequest, context: { params: Promise<{ nextauth: string[] }> }) {
  const response = await (handler as unknown as Handler)(withProxyOrigin(request), context);
  return response;
}

export { wrapped as GET, wrapped as POST };
