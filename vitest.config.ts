import { defineConfig } from "vitest/config";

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
      "@groundhog/core": new URL("./packages/core/src/index.ts", import.meta.url).pathname,
      "@groundhog/agents": new URL("./packages/agents/src/index.ts", import.meta.url).pathname,
      "@groundhog/ui": new URL("./packages/ui/src/index.ts", import.meta.url).pathname
    }
  }
});
