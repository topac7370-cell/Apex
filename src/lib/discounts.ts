import { prisma } from "./prisma";
import { parseJsonArray } from "./utils";

export type DiscountResult = {
  valid: boolean;
  message: string;
  discountId?: string;
  code?: string;
  discountAmount?: number;
  finalAmount?: number;
};

export async function calculateDiscount(input: {
  code: string;
  productId: string;
  subtotal: number;
  userId: string;
}): Promise<DiscountResult> {
  const code = input.code.trim().toUpperCase();
  if (!code) return { valid: false, message: "کد تخفیف را وارد کنید" };

  const discount = await prisma.discount.findUnique({ where: { code } });
  if (!discount || !discount.active) return { valid: false, message: "کد تخفیف معتبر نیست" };
  const now = new Date();
  if (discount.startsAt && discount.startsAt > now) return { valid: false, message: "زمان استفاده از این کد شروع نشده است" };
  if (discount.endsAt && discount.endsAt < now) return { valid: false, message: "مهلت استفاده از این کد تمام شده است" };
  if (discount.usageLimit !== null && discount.usedCount >= discount.usageLimit) {
    return { valid: false, message: "ظرفیت استفاده از این کد تکمیل شده است" };
  }
  if (input.subtotal < discount.minAmount) {
    return { valid: false, message: `حداقل مبلغ خرید برای این کد ${discount.minAmount.toLocaleString("fa-IR")} تومان است` };
  }

  const productIds = parseJsonArray(discount.productIds);
  if (productIds.length && !productIds.includes(input.productId)) {
    return { valid: false, message: "این کد برای محصول انتخابی قابل استفاده نیست" };
  }

  const userUsage = await prisma.order.count({
    where: {
      userId: input.userId,
      discountCode: code,
      status: { in: ["PENDING", "PAID", "PROCESSING", "COMPLETED"] }
    }
  });
  if (userUsage >= discount.perUserLimit) {
    return { valid: false, message: "سهمیه استفاده شما از این کد تکمیل شده است" };
  }

  let amount = discount.type === "PERCENT"
    ? Math.floor(input.subtotal * discount.value / 100)
    : discount.value;
  if (discount.maxDiscount !== null) amount = Math.min(amount, discount.maxDiscount);
  amount = Math.max(0, Math.min(amount, input.subtotal));
  return {
    valid: true,
    message: "کد تخفیف اعمال شد",
    discountId: discount.id,
    code,
    discountAmount: amount,
    finalAmount: input.subtotal - amount
  };
}
