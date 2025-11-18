import { subscriptionSchema } from "@/types/subscription";
import { co } from "jazz-tools";

const AppRootSchema = co.map({
  subscriptions: co.list(subscriptionSchema),
});

const AppProfileSchema = co.profile();

export const AppAccountSchema = co
  .account({
    root: AppRootSchema,
    profile: AppProfileSchema,
  })
  .withMigration((account) => {
    console.log("[Jazz] Running migration for account:", account);

    const hasRoot = account.$jazz.has("root");

    // only initialize once if root does not exist yet.
    if (!hasRoot || !account.root) {
      console.log("[Jazz] Initializing root with empty subscriptions");
      account.$jazz.set("root", { subscriptions: [] });
    } else {
      console.log("[Jazz] Root already initialized with subscriptions");
    }
  });
