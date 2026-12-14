import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const serverOnlyStub = fileURLToPath(new URL("./tests/stubs/server-only.ts", import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    // "server-only" lança erro fora do bundler do Next; nos testes vira um módulo vazio.
    alias: { "server-only": serverOnlyStub },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["**/*.int.test.ts", "e2e/**", "node_modules/**"],
          setupFiles: ["./tests/setup-dom.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          environment: "node",
          include: ["tests/integration/**/*.int.test.ts", "src/**/*.int.test.ts"],
          // Um banco compartilhado: arquivos em série evitam interferência.
          fileParallelism: false,
          testTimeout: 30_000,
          setupFiles: ["tests/setup-integration-env.ts"],
        },
      },
    ],
  },
})
