import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions, oauthAvailability } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "ورود به حساب" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  if (session?.user) redirect(params.callbackUrl || "/dashboard");
  return <AuthForm mode="login" oauth={oauthAvailability()} callbackUrl={params.callbackUrl || "/dashboard"} error={params.error} />;
}
