import { getServerSession } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authOptions, oauthAvailability } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "ورود به حساب" };

function safeCallback(value?: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  const callbackUrl = safeCallback(params.callbackUrl);
  // کاربری که از قبل وارد شده نباید فرم ورود را ببیند (منشأ پیام مبهم «خوش برگشتی»)
  if (session?.user) redirect(callbackUrl);
  // اگر دامنه فعلی با NEXTAUTH_URL نمی‌خواند، ورود با گوگل/گیت‌هاب خطای untrusted callback می‌دهد
  const headerList = await headers();
  const host = (headerList.get("x-forwarded-host") || headerList.get("host") || "").split(",")[0].trim();
  const configured = process.env.NEXTAUTH_URL || "";
  let domainMismatch = false;
  try {
    const configuredHost = configured ? new URL(configured).host : "";
    domainMismatch = Boolean(host && configuredHost && configuredHost !== host);
  } catch {
    domainMismatch = Boolean(host && configured);
  }

  return (
    <>
      {domainMismatch && (
        <div className="mx-auto mb-4 w-full max-w-md rounded-xl border border-warning/30 bg-warning/10 p-3 text-[11px] leading-6 text-warning">
          دامنه فعلی «{host}» با <code dir="ltr">NEXTAUTH_URL</code> («{configured}») یکی نیست؛ ورود با ایمیل کار می‌کند ولی
          برای گوگل/گیت‌هاب باید <code dir="ltr">NEXTAUTH_URL=https://{host}</code> را در تنظیمات سرویس بگذاری.
        </div>
      )}
      <AuthForm mode="login" oauth={oauthAvailability()} callbackUrl={callbackUrl} error={params.error} />
    </>
  );
}
