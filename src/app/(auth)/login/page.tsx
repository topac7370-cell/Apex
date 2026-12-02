import { getServerSession } from "next-auth";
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
  return <AuthForm mode="login" oauth={oauthAvailability()} callbackUrl={callbackUrl} error={params.error} />;
}
