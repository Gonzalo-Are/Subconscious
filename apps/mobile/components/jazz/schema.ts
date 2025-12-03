import { subscriptionSchema } from "@/types/subscription";
import { co } from "jazz-tools";
import { z } from "zod";

const AppRootSchema = co.map({
  subscriptions: co.list(subscriptionSchema),
  budgetCents: z.number().int().nonnegative(),
  notificationSettings: co.map({
    enabled: z.boolean(),
    daysBefore: z.number().int().nonnegative(),
  }),
  paidBills: z.record(z.string(), z.boolean()).optional(),
});

const AppProfileSchema = co.profile();

export const AppAccountSchema = co
  .account({
    root: AppRootSchema,
    profile: AppProfileSchema,
  })
  .withMigration(async (account): Promise<void> => {
    console.log("[Jazz] Running migration for account:", account);

    const hasRoot = account.$jazz.has("root");

    // only initialize once if root does not exist yet.
    if (!hasRoot || !account.root) {
      console.log("[Jazz] Initializing root with defaults");
      account.$jazz.set("root", {
        subscriptions: [],
        budgetCents: 0,
        notificationSettings: { enabled: false, daysBefore: 7 },
      });
    } else {
      console.log("[Jazz] Ensuring root has required fields");
      const { root } = await account.$jazz.ensureLoaded({
        resolve: { root: true },
      });
      if (!root.$jazz.has("subscriptions")) {
        root.$jazz.set("subscriptions", []);
      }
      if (!root.$jazz.has("budgetCents")) {
        root.$jazz.set("budgetCents", 0);
      }
      if (!root.$jazz.has("notificationSettings")) {
        root.$jazz.set("notificationSettings", { enabled: false, daysBefore: 7 });
      }
      if (!root.$jazz.has("paidBills")) {
        root.$jazz.set("paidBills", {});
      }
    }
  });
