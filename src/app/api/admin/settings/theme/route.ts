import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getApiUser, audit } from "@/lib/api-auth";
import { ADMIN_ROLES } from "@/lib/constants";
import { setSetting } from "@/lib/settings";

const hsl = z.string().regex(/^\d{1,3}(\.\d+)? \d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/);
const schema = z.object({
  siteName: z.string().trim().min(1).max(30),
  serverIp: z.string().trim().min(3).max(100),
  primary: hsl,
  accent: hsl,
  background: hsl,
  card: hsl,
  foreground: hsl,
  mutedForeground: hsl,
  border: hsl,
  radius: z.number().int().min(4).max(28),
  fontScale: z.number().int().min(85).max(115),
  animations: z.boolean(),
  glass: z.boolean(),
  announcement: z.string().trim().max(180),
  heroTitle: z.string().trim().min(2).max(100),
  heroSubtitle: z.string().trim().min(2).max(300)
});

export async function POST(request: Request) {
  const user = await getApiUser(ADMIN_ROLES);
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = schema.parse(await request.json());
    await setSetting("theme", body);
    revalidateTag("theme");
    await audit({ actorId: user.id, action: "appearance.updated", entity: "SiteSetting", entityId: "theme", request });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message || "مقادیر معتبر نیست" }, { status: 400 });
    return NextResponse.json({ error: "ذخیره تنظیمات انجام نشد" }, { status: 500 });
  }
}
