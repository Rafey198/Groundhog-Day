import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "packages/**/*.test.ts",
      "tests/integration/**/*.test.ts"
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"]
    }
  },
  resolve: {
    alias: {
      "@groundhog/core": fileURLToPath(new URL("./packages/core/src/index.ts", import.meta.url)),
      "@groundhog/agents": fileURLToPath(new URL("./packages/agents/src/index.ts", import.meta.url)),
      "@groundhog/ui": fileURLToPath(new URL("./packages/ui/src/index.ts", import.meta.url))
    }
  }
});
