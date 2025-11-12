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
  .withMigration((account, creationProps) => {});
