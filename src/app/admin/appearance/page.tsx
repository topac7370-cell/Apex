import { getTheme } from "@/lib/settings";
import { AppearanceForm } from "@/components/appearance-form";

export const metadata = { title: "ظاهر و شخصی‌سازی" };

export default async function AppearancePage() {
  const theme = await getTheme();
  return <AppearanceForm initial={theme} />;
}
