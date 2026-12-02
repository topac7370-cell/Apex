import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata = { title: "تکمیل خرید" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  if (!params.product) redirect("/store");
  const product = await prisma.product.findUnique({
    where: { slug: params.product },
    include: { category: true, server: true }
  });
  if (!product || !product.active) redirect("/store");

  return (
    <div className="container-app py-10 sm:py-14">
      <CheckoutForm
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          type: product.type,
          icon: product.icon,
          color: product.color,
          shortDescription: product.shortDescription,
          durationDays: product.durationDays
        }}
        linkedName={user.minecraftName}
        defaultPlayer={user.minecraftName || ""}
      />
    </div>
  );
}
