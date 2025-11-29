export type SubscriptionHit = {
  name: string;
  merchant_slug: string;
  billing: {
    price: number;
    interval: "monthly" | "yearly";
  };
  [key: string]: unknown;
};
