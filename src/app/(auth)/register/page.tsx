import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions, oauthAvailability } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "ساخت حساب کاربری" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  const callbackUrl = params.callbackUrl && params.callbackUrl.startsWith("/") && !params.callbackUrl.startsWith("//")
    ? params.callbackUrl
    : "/dashboard";
  // اگر همین الان وارد شده‌ای، فرم ثبت‌نام بی‌معنی است
  if (session?.user) redirect(callbackUrl);
  return <AuthForm mode="register" oauth={oauthAvailability()} callbackUrl={callbackUrl} />;
}
