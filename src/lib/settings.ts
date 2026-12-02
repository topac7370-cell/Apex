import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { DEFAULT_THEME, type ThemeSettings } from "./constants";

export const getTheme = unstable_cache(
  async (): Promise<ThemeSettings> => {
    try {
      const row = await prisma.siteSetting.findUnique({ where: { key: "theme" } });
      if (!row) return DEFAULT_THEME;
      return { ...DEFAULT_THEME, ...JSON.parse(row.value) };
    } catch {
      return DEFAULT_THEME;
    }
  },
  ["apex-theme"],
  { tags: ["theme"], revalidate: 60 }
);

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key } });
    return row ? { ...fallback, ...JSON.parse(row.value) } : fallback;
  } catch {
    return fallback;
  }
}

export async function setSetting(key: string, value: unknown) {
  return prisma.siteSetting.upsert({
    where: { key },
    create: { key, value: JSON.stringify(value) },
    update: { value: JSON.stringify(value) }
  });
}
