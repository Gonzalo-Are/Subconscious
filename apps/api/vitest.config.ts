import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const schemasSrcPath = resolvePath(__dirname, "../../packages/schemas/src/index.ts");

export default defineWorkersConfig({
  resolve: {
    alias: {
      "@project-bills/schemas": schemasSrcPath,
    },
  },
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: "./wrangler.jsonc" },
      },
    },
    reporters: ["default", "junit"],
    outputFile: {
      junit: "./test-results/junit.xml",
    },
  },
});
