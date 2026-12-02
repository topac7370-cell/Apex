import { prisma } from "@/lib/prisma";
import { FaqManager } from "@/components/faq-manager";
import { parseJsonArray } from "@/lib/utils";

export const metadata = { title: "مدیریت دانش ربات" };
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const faqs = await prisma.faq.findMany({ orderBy: { sortOrder: "asc" } });
  return <FaqManager faqs={faqs.map((faq) => ({ ...faq, keywords: parseJsonArray(faq.keywords), createdAt: faq.createdAt.toISOString(), updatedAt: faq.updatedAt.toISOString() }))} />;
}
