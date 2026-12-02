import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions, oauthAvailability } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "ساخت حساب کاربری" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  if (session?.user) redirect(params.callbackUrl || "/dashboard");
  return <AuthForm mode="register" oauth={oauthAvailability()} callbackUrl={params.callbackUrl || "/dashboard"} />;
}
