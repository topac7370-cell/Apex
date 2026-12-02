import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { hasRole } from "./constants";
import { prisma } from "./prisma";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({ where: { id: session.user.id } });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard");
  return user;
}

export async function requirePageRole(allowed: readonly string[]) {
  const user = await requireUser();
  if (!hasRole(user.role, allowed)) redirect("/dashboard?error=forbidden");
  return user;
}

export function can(role: string | null | undefined, allowed: readonly string[]) {
  return hasRole(role, allowed);
}
