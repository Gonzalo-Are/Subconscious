export const SearchAgentResponseSchema = {
  type: "json_schema",
  json_schema: {
    name: "MerchantWithSubscriptionsResponse",
    schema: {
      type: "object",
      description: "Response containing a merchant and its subscriptions.",
      additionalProperties: false,
      required: ["merchant", "subscriptions"],
      properties: {
        merchant: {
          type: "object",
          description: "Detailed merchant information.",
          additionalProperties: false,
          required: [
            "id",
            "slug",
            "name",
            "logoPath",
            "website",
            "country",
            "categories",
            "counts",
          ],
          properties: {
            id: {
              type: "string",
              description: "Unique merchant identifier. Format: <merchant_slug>",
            },
            slug: { type: "string", minLength: 1, description: "Human-readable merchant slug." },
            name: { type: "string", description: "Merchant display name." },
            logoPath: { type: "string", description: "Path to the merchant logo in our API." },
            website: { type: "string", description: "Merchant website URL." },
            country: {
              type: "string",
              pattern: "^[A-Z]{2}$",
              description: "ISO 3166-1 alpha-2 country code.",
            },
            categories: {
              type: "array",
              items: { type: "string" },
              description: "List of category names for the merchant.",
            },
            counts: {
              type: "object",
              description: "Aggregated counters related to the merchant.",
              additionalProperties: false,
              required: ["subscriptions"],
              properties: {
                subscriptions: {
                  type: "integer",
                  minimum: 0,
                  description: "Number of subscriptions for this merchant.",
                },
              },
            },
          },
        },
        subscriptions: {
          type: "array",
          description: "List of subscriptions associated with the merchant.",
          items: {
            type: "object",
            description: "Subscription summary item.",
            additionalProperties: false,
            required: ["id", "name", "billing"],
            properties: {
              id: {
                type: "string",
                description:
                  "Unique subscription identifier. Format: <merchant_slug>-<subscription_slug>",
              },
              name: { type: "string", description: "Subscription name." },
              billing: {
                type: "object",
                description: "Billing details for the subscription.",
                additionalProperties: false,
                required: ["interval", "price", "currency"],
                properties: {
                  interval: {
                    type: "string",
                    enum: ["monthly", "yearly"],
                    description: "Billing interval for the subscription.",
                  },
                  price: {
                    type: "number",
                    minimum: 0,
                    description: "Recurring price for the subscription.",
                  },
                  currency: {
                    type: "string",
                    pattern: "^[A-Z]{3}$",
                    description: "ISO 4217 currency code (e.g., USD).",
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

export const SearchAgentSubscriptionsSchema = {
  type: "json_schema",
  json_schema: {
    name: "Subscriptions",
    schema: {
      type: "object",
      required: ["subscriptions"],
      properties: {
        items: {
          type: "array",
          description: "List of subscriptions associated with the merchant.",
          items: {
            type: "object",
            description: "Subscription summary item.",
            additionalProperties: false,
            required: ["id", "name", "billing"],
            properties: {
              id: {
                type: "string",
                description:
                  "Unique subscription identifier. Format: <merchant_slug>-<subscription_slug>",
              },
              name: {
                type: "string",
                description:
                  "Subscription name. Format: <merchant_name> <subscription_name> (<interval>). Note, for the subscription name, keep as short as possible. Additionaly, if the subscription name already includes the merchant name, do not include it again.",
              },
              billing: {
                type: "object",
                description: "Billing details for the subscription.",
                additionalProperties: false,
                required: ["interval", "price", "currency"],
                properties: {
                  interval: {
                    type: "string",
                    enum: ["monthly", "yearly"],
                    description: "Billing interval for the subscription.",
                  },
                  price: {
                    type: "number",
                    minimum: 0,
                    description: "Recurring price for the subscription. If free, set to 0.",
                  },
                  currency: {
                    type: "string",
                    pattern: "^[A-Z]{3}$",
                    description: "ISO 4217 currency code (e.g., USD).",
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

export const SearchAgentMerchantSchema = {
  type: "json_schema",
  json_schema: {
    name: "MerchantDetail",
    schema: {
      type: "object",
      additionalProperties: false,
      required: [
        /* "id",  "slug", */ "name",
        /* "logoPath", */ "website",
        "country",
        "categories" /* "counts" */,
      ],
      properties: {
        // id: { type: "string" }, // not included in the schema because it is handled separately
        // slug: { type: "string", minLength: 1 }, // not included in the schema because it is handled separately
        name: { type: "string" },
        // logoPath: { type: "string" },  // not included in the schema because it is handled separately
        website: { type: "string" },
        country: { type: "string", pattern: "^[A-Z]{2}$" },
        categories: { type: "array", items: { type: "string" } },
        // counts: { // not included in the schema because it is handled separately
        //     type: "object",
        //     required: ["subscriptions"],
        //     additionalProperties: false,
        //     properties: { subscriptions: { type: "integer", minimum: 0 } },
        // },
      },
    },
  },
};
