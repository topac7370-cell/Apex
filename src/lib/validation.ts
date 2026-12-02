import { z } from "zod";

export const discountSchema = z.object({
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().int().min(1),
  maxDiscount: z.number().int().min(0).nullable().optional(),
  minAmount: z.number().int().min(0).default(0),
  usageLimit: z.number().int().min(1).nullable().optional(),
  perUserLimit: z.number().int().min(1).max(100).default(1),
  productIds: z.array(z.string()).default([]),
  active: z.boolean().default(true),
  startsAt: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional()
});

export const faqSchema = z.object({
  question: z.string().trim().min(3).max(300),
  answer: z.string().trim().min(3).max(4000),
  keywords: z.array(z.string()).default([]),
  active: z.boolean().default(true),
  sortOrder: z.number().int().default(0)
});
