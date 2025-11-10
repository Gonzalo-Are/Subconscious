import { z } from "zod";

export const BillingIntervalSchema = z.enum(["monthly", "yearly"]);
export const CurrencyCodeSchema = z.string().regex(/^[A-Z]{3}$/);
export const PriceSchema = z.number().nonnegative();
export const CursorSchema = z.string().min(1);

export const ErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

const MerchantBaseSchema = z.object({
  id: z.string(),
  slug: z.string().min(1).optional(),
  name: z.string(),
  logoPath: z.string().optional(),
});

export const MerchantSummarySchema = MerchantBaseSchema;

export const MerchantDetailSchema = MerchantBaseSchema.extend({
  website: z.url().optional(),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  categories: z.array(z.string()),
  counts: z.object({ subscriptions: z.number().int().nonnegative() }),
});

export const MerchantForSubscriptionDetailSchema = MerchantBaseSchema.extend({
  website: z.url().optional(),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
});

export const SubscriptionBillingSchema = z.object({
  interval: BillingIntervalSchema,
  price: PriceSchema,
  currency: CurrencyCodeSchema,
});

export const HighlightsSchema = z.object({
  name: z.array(z.string()).optional(),
  merchantName: z.array(z.string()).optional(),
});

export const SubscriptionAutocompleteItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  billing: SubscriptionBillingSchema.pick({ interval: true, price: true, currency: true }),
  merchant: MerchantSummarySchema,
  highlights: HighlightsSchema.optional(),
});

export const SubscriptionSearchItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  billing: SubscriptionBillingSchema.pick({ interval: true, price: true, currency: true }),
  category: z.string().optional(),
  merchant: MerchantSummarySchema,
});

export const SubscriptionDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  billing: SubscriptionBillingSchema,
  category: z.string().optional(),
  merchant: MerchantForSubscriptionDetailSchema,
});

export const AutocompleteResponseSchema = z.array(SubscriptionAutocompleteItemSchema);

export const SubscriptionsSearchResponseSchema = z.object({
  items: z.array(SubscriptionSearchItemSchema),
  nextCursor: CursorSchema.nullable(),
});

export const MerchantDetailResponseSchema = MerchantDetailSchema;

export const MerchantSubscriptionsListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  billing: SubscriptionBillingSchema.pick({ interval: true, price: true, currency: true }),
});

export const MerchantSubscriptionsListResponseSchema = z.object({
  items: z.array(MerchantSubscriptionsListItemSchema),
  nextCursor: CursorSchema.nullable(),
});

// Combined response for merchant details and its subscriptions
export const MerchantWithSubscriptionsResponseSchema = z.object({
  merchant: MerchantDetailSchema,
  subscriptions: z.array(MerchantSubscriptionsListItemSchema),
});

export type BillingInterval = z.infer<typeof BillingIntervalSchema>;
export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;
export type MerchantSummary = z.infer<typeof MerchantSummarySchema>;
export type MerchantDetail = z.infer<typeof MerchantDetailSchema>;
export type SubscriptionBilling = z.infer<typeof SubscriptionBillingSchema>;
export type SubscriptionAutocompleteItem = z.infer<typeof SubscriptionAutocompleteItemSchema>;
export type SubscriptionSearchItem = z.infer<typeof SubscriptionSearchItemSchema>;
export type SubscriptionDetail = z.infer<typeof SubscriptionDetailSchema>;
export type AutocompleteResponse = z.infer<typeof AutocompleteResponseSchema>;
export type SubscriptionsSearchResponse = z.infer<typeof SubscriptionsSearchResponseSchema>;
export type MerchantSubscriptionsListItem = z.infer<typeof MerchantSubscriptionsListItemSchema>;
export type MerchantSubscriptionsListResponse = z.infer<
  typeof MerchantSubscriptionsListResponseSchema
>;
export type ErrorTemplate = z.infer<typeof ErrorSchema>;

export type MerchantWithSubscriptionsResponse = z.infer<
  typeof MerchantWithSubscriptionsResponseSchema
>;
