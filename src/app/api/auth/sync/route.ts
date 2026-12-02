import { NextResponse } from "next/server";
import { encode } from "next-auth/jwt";
import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { resolveOrigin } from "@/lib/origin";

/**
 * همگام‌سازی نشست بعد از ورود.
 *
 * مشکل: در محیط پیش‌نمایش/پروکسی، کوکی نشست روی دامنه‌ی دیگری ست می‌شود و
 * مرورگر کاربر آن را برنمی‌گرداند؛ نتیجه: پیام «خوش برگشتی» ولی کاربر وارد نشده است.
 *
 * راه‌حل: مرورگر همین درخواست را از origin خودش می‌فرستد؛ اگر نشست معتبر وجود
 * داشته باشد، همان توکن روی origin فعلی بازنویسی می‌شود.
 */
export async function POST(request: Request) {
  const origin = resolveOrigin(request.headers);
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, reason: "no_session", origin }, { headers: { "Cache-Control": "no-store" } });
  }

  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return NextResponse.json({ ok: false, reason: "no_secret" }, { status: 500 });

  const token = await encode({
    secret,
    token: {
      sub: session.user.id,
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      picture: session.user.image,
      role: session.user.role
    }
  });

  const isHttps = origin.startsWith("https://");
  const cookieStore = await cookies();
  cookieStore.set(isHttps ? "__Secure-next-auth.session-token" : "next-auth.session-token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: 30 * 24 * 60 * 60
  });

  const response = NextResponse.json(
    { ok: true, user: { id: session.user.id, name: session.user.name, email: session.user.email, role: session.user.role } },
    { headers: { "Cache-Control": "no-store" } }
  );
  // اگر حالت secure و غیر-secure هر دو وجود داشته باشند، نسخه‌ی اشتباه حذف می‌شود
  response.cookies.delete(isHttps ? "next-auth.session-token" : "__Secure-next-auth.session-token");
  return response;
}
