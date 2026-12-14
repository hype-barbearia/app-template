import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

/**
 * Regras de arquitetura do Engineering OS (docs/arquitetura.md).
 * Elas transformam as fronteiras entre camadas em erro de lint, não só em convenção.
 */
const noDeepModuleImports = {
  group: ["@/modules/*/*", "!@/modules/*/ui"],
  message:
    "Importe um módulo pela sua API pública (@/modules/<nome>), nunca pelo interior. Dentro do próprio módulo, use caminhos relativos.",
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
    "drizzle/**",
  ]),

  // Regras gerais de qualidade
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "always"],
      "no-restricted-imports": ["error", { patterns: [noDeepModuleImports] }],
    },
  },

  // 1. Apresentação (src/app): nunca fala direto com o banco ou com a persistência.
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            noDeepModuleImports,
            {
              group: ["@/lib/db", "@/lib/db/*", "drizzle-orm", "drizzle-orm/*", "postgres"],
              message:
                "A camada de apresentação chama casos de uso (@/modules/<nome>), nunca o banco direto.",
            },
          ],
        },
      ],
    },
  },

  // 3. Regras de negócio (domain): puras, sem framework, banco ou I/O.
  {
    files: ["src/modules/*/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/lib/*",
                "@/app/*",
                "next",
                "next/*",
                "react",
                "react-dom",
                "drizzle-orm",
                "drizzle-orm/*",
                "postgres",
                "@supabase/*",
                "../application/*",
                "../infrastructure/*",
                "../ui/*",
              ],
              message:
                "O domínio é puro: só TypeScript e zod. Sem framework, banco ou outras camadas.",
            },
          ],
        },
      ],
    },
  },

  // Componentes de UI (dos módulos e compartilhados) não acessam persistência.
  {
    files: ["src/modules/*/ui/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            noDeepModuleImports,
            {
              group: ["@/lib/db", "@/lib/db/*", "../infrastructure/*", "drizzle-orm", "postgres"],
              message:
                "Componentes de UI não acessam o banco. Use Server Actions ou dados vindos por props.",
            },
          ],
        },
      ],
    },
  },

  // Código gerado pelo shadcn (`npx shadcn add` sobrescreve): não editamos à mão,
  // então só relaxamos o que ele viola. Componentes próprios ficam fora de components/ui.
  {
    files: ["src/components/ui/**/*.{ts,tsx}", "src/hooks/use-mobile.ts"],
    rules: { eqeqeq: "off", "react-hooks/set-state-in-effect": "off" },
  },

  // Testes e scripts podem usar console e importar o que precisarem.
  {
    files: ["**/*.test.{ts,tsx}", "e2e/**/*.ts", "scripts/**/*.ts", "tests/**/*.ts"],
    rules: { "no-console": "off", "no-restricted-imports": "off" },
  },
])

export default eslintConfig
