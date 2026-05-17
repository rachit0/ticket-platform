import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/__tests__/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/pricing/**/*.ts"],
      exclude: ["src/pricing/types.ts"],
      reporter: ["text", "text-summary", "lcov"],
    },
    testTimeout: 30000,
  },
});
