import { z } from "zod";

export const occurrenceSchema = z.enum(["weekly", "monthly", "yearly"]);
export type Occurrence = z.infer<typeof occurrenceSchema>;

export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u, "Expected YYYY-MM-DD");

export const subscriptionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  merchantSlug: z.string().min(1).optional(),
  merchantName: z.string().min(1).optional(),
  amountCents: z.number().int().nonnegative(),
  occurrence: occurrenceSchema,
  firstChargeDate: isoDateSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Subscription = z.infer<typeof subscriptionSchema>;

export const newSubscriptionInputSchema = z.object({
  name: z.string().min(1),
  merchantSlug: z.string().min(1).optional(),
  merchantName: z.string().min(1).optional(),
  amountCents: z.number().int().nonnegative(),
  occurrence: occurrenceSchema,
  firstChargeDate: isoDateSchema,
});
export type NewSubscriptionInput = z.infer<typeof newSubscriptionInputSchema>;

export const updateSubscriptionInputSchema = z.object({
  name: z.string().min(1).optional(),
  merchantSlug: z.string().min(1).optional(),
  merchantName: z.string().min(1).optional(),
  amountCents: z.number().int().nonnegative().optional(),
  occurrence: occurrenceSchema.optional(),
  firstChargeDate: isoDateSchema.optional(),
});
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionInputSchema>;

export function generateId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
