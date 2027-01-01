import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";
import i18next from "eslint-plugin-i18next";

// Physical-direction Tailwind classes are forbidden (RTL-first, contract 7.1).
const PHYSICAL =
  "(?:^|[\\s:\"'`])-?(?:ml|mr|pl|pr|left|right)-|(?:^|[\\s:\"'`])(?:text-left|text-right|border-l|border-r)(?:$|[\\s\"'`])";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "node_modules/**", "next-env.d.ts", "scripts/**"]),
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "no-console": "error",
      "no-debugger": "error",
      "no-alert": "error",
      "no-restricted-exports": ["error", { restrictDefaultExports: { direct: true } }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: `Literal[value=/${PHYSICAL}/]`,
          message:
            "Use logical Tailwind classes (ms-, me-, ps-, pe-, start-, end-, text-start, border-s).",
        },
        {
          selector: `TemplateElement[value.raw=/${PHYSICAL}/]`,
          message:
            "Use logical Tailwind classes (ms-, me-, ps-, pe-, start-, end-, text-start, border-s).",
        },
      ],
    },
  },
  {
    files: ["src/**/*.tsx"],
    plugins: { i18next },
    rules: {
      "i18next/no-literal-string": [
        "error",
        {
          mode: "jsx-only",
          "jsx-attributes": { include: ["aria-label", "alt", "title", "placeholder"] },
          words: { exclude: ["[0-9!-/:-@[-`{-~]+", "[A-Z_-]+"] },
        },
      ],
    },
  },
  {
    // Next.js requires default exports for these files only.
    files: [
      "next.config.ts",
      "src/i18n/request.ts",
      "src/types/*.d.ts",
      "src/app/**/{page,layout,loading,error,global-error,not-found,template}.tsx",
      "src/app/**/*.ts",
      "src/proxy.ts",
    ],
    rules: { "no-restricted-exports": "off" },
  },
  {
    // Layering (contract 4.3).
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app" },
        { type: "feature", pattern: "src/features/*" },
        { type: "component", pattern: "src/components" },
        { type: "lib", pattern: "src/lib" },
        { type: "schema", pattern: "src/schemas" },
        { type: "store", pattern: "src/stores" },
        { type: "type", pattern: "src/types" },
        { type: "config", pattern: "src/config" },
        { type: "i18n", pattern: "src/i18n" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          policies: [
            {
              from: { element: { type: "feature" } },
              disallow: { to: { element: { type: "app" } } },
              message: "features must not import from app",
            },
            {
              from: { element: { type: "component" } },
              disallow: { to: { element: { types: ["feature", "app"] } } },
              message: "components must not import from features or app",
            },
            {
              from: { element: { type: "lib" } },
              disallow: { to: { element: { types: ["feature", "component", "app"] } } },
              message: "lib must not import from features, components or app",
            },
            {
              from: { element: { types: ["schema", "type", "config"] } },
              disallow: { to: { element: { types: ["feature", "component", "app"] } } },
              message: "schemas, types and config must not import features, components or app",
            },
          ],
        },
      ],
    },
  },
]);
