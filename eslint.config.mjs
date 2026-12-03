import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const FEATURES = ["auth", "dashboard", "users", "settings", "showcase"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "react/jsx-no-target-blank": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: "Use @/ imports instead of parent-relative imports.",
            },
          ],
          paths: [
            {
              name: "js-cookie",
              message: "Tokens live in httpOnly cookies set by the BFF; never read them in the browser.",
            },
          ],
        },
      ],
    },
  },
  // Feature folders never import each other; compose them in src/app.
  ...FEATURES.map((feature) => ({
    files: [`src/features/${feature}/**`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: FEATURES.filter((f) => f !== feature).map(
                (f) => `@/features/${f}/*`,
              ),
              message: "Features must not import other features. Compose them in src/app or move shared code to components/, hooks/ or lib/.",
            },
            { group: ["../*"], message: "Use @/ imports." },
          ],
        },
      ],
    },
  })),
  // Shared layers stay feature-agnostic.
  {
    files: ["src/components/**", "src/hooks/**", "src/lib/**", "src/utils/**", "src/store/**"],
    ignores: ["src/components/layout/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/features/*"], message: "Shared code must not depend on a feature." },
            { group: ["../*"], message: "Use @/ imports." },
          ],
        },
      ],
    },
  },
  {
    files: ["src/components/ui/**", "src/test/**", "**/*.test.ts", "**/*.test.tsx"],
    rules: { "@typescript-eslint/no-unused-vars": "off", "react-hooks/set-state-in-effect": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "coverage/**", "playwright-report/**"]),
]);

export default eslintConfig;
