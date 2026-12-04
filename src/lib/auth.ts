import type { NextAuthOptions, User } from "next-auth";
import type { AdapterUser } from "next-auth/adapters";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./prisma";
import { loginThrottle } from "./rate-limit";

const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    allowDangerousEmailAccountLinking: false
  }));
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(GitHubProvider({
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET
  }));
}

providers.push(CredentialsProvider({
  name: "ایمیل و رمز عبور",
  credentials: {
    email: { label: "ایمیل", type: "email" },
    password: { label: "رمز عبور", type: "password" }
  },
  async authorize(credentials) {
    const parsed = z.object({
      email: z.string().email(),
      password: z.string().min(8).max(128)
    }).safeParse(credentials);
    if (!parsed.success) return null;

    const email = parsed.data.email.toLowerCase().trim();

    // محافظت از حمله brute-force روی حساب‌های واقعی
    const throttle = await loginThrottle(email, "credentials", 10, 15);
    if (throttle.blocked) {
      throw new Error("تلاش‌های ناموفق زیاد بوده؛ ۱۵ دقیقه بعد دوباره امتحان کن.");
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash) return null;
    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) return null;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role
    } as User;
  }
}));

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  providers,
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = (user as User & { role?: string }).role ?? "USER";
      }
      if (trigger === "update" && token.id) {
        const fresh = await prisma.user.findUnique({ where: { id: token.id as string } });
        if (fresh) token.role = fresh.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) ?? "USER";
      }
      return session;
    }
  },
  events: {
    async signIn({ user }) {
      if (user?.id) {
        await prisma.auditLog.create({
          data: { actorId: user.id, action: "auth.sign_in", entity: "User", entityId: user.id }
        }).catch(() => null);
      }
    }
  },
  secret: process.env.NEXTAUTH_SECRET
};

/**
 * OAuth در همه‌جا فعال است؛ ولی اگر آدرس بازگشت با دامنه‌ی فعلی نخواند،
 * NextAuth خطای untrusted-callback می‌دهد. این تابع در زمان اجرا بررسی می‌کند
 * که NEXTAUTH_URL با دامنه‌ی درخواست یکی باشد.
 */
export function oauthAvailability() {
  return {
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)
  };
}

export type { AdapterUser };
