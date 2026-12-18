import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";
import unicorn from "eslint-plugin-unicorn";
import { builtinModules } from "node:module";
import path from "node:path";

const defineTool = "CallExpression[callee.name='defineTool']";
const toolConfig = `${defineTool} > ObjectExpression.arguments:first-child`;
const toolName = `${toolConfig} > Property[key.name='name'] > .value`;

const toolRules = [
  {
    selector: `${toolName}[type='Literal'][value!=/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/]`,
    message: "Tool names must be snake_case.",
  },
  {
    selector: `${toolName}:not([type='Literal'])`,
    message: "Tool names must be inline string literals so their casing can be linted.",
  },
  {
    selector: `${toolConfig}:not(:has(> Property[key.name='name']))`,
    message: "Tools must have a name.",
  },
  {
    selector: `${toolConfig}:not(:has(> Property[key.name='icon']))`,
    message: "Tools must declare an icon (a name from the brand's icons) as a string literal.",
  },
  {
    selector: `${toolConfig} > Property[key.name='icon'] > .value:not(Literal)`,
    message: "Tool icons must be inline string literals.",
  },
  {
    selector: `${toolConfig}:not(:has(Property[key.name='annotations'] Property[key.name='readOnlyHint'] > Literal[raw=/^(true|false)$/]))`,
    message: "Tools must set annotations.readOnlyHint to true or false.",
  },
];

const parentImports = {
  regex: String.raw`^\.\./(?!(\.\./)*package\.json$)`,
  message: "Use the @/ alias instead of parent imports.",
};

const ormImports = {
  regex: "^(drizzle-orm|drizzle-kit|mssql|tedious)(/|$)",
  message: "Only the repository (src/db) talks to the database.",
};

const dbImports = {
  regex: String.raw`^@/db/`,
  message:
    "/mcp, /health and the service never reach the database; read the brand cache or use the BrandRepository port.",
};

const adapterImports = {
  regex: String.raw`^@/links/`,
  message: "The service checks links through the LinkChecker port; the composition root injects the HTTP adapter.",
};

const serviceFrameworkImports = {
  regex: "^(@tanstack/|@modelcontextprotocol/|nitro)",
  message: "The service is framework-free.",
};

const servicePatterns = [parentImports, ormImports, dbImports, adapterImports, serviceFrameworkImports];

const browserMessage =
  "Browser code (src/domain, src/tools, src/service, src/admin, components, lib, hooks, *.tsx) must stay browser-safe.";

const builtinImports = builtinModules.map((name) => ({ name, message: browserMessage }));

const serverImports = {
  regex: String.raw`^(node:|bun$|bun:|@modelcontextprotocol/server|drizzle)|\.server(\.ts)?$|\.json$`,
  message: "Browser code must stay browser-safe: no Node, Bun, MCP server, Drizzle, *.server.ts or brand JSON imports.",
};

const local = {
  rules: {
    "tool-name-matches-folder": {
      meta: { type: "problem", schema: [] },
      create(context) {
        const parts = path.relative(context.cwd, context.filename).split(path.sep);
        const folder = parts[0] === "src" && parts[1] === "tools" && parts.length > 3 ? parts[2] : undefined;
        if (!folder) return {};
        const expected = folder.replaceAll("-", "_");
        return {
          [`${toolName}[type='Literal']`](node) {
            if (node.value !== expected) {
              context.report({ node, message: `Tool in folder "${folder}" must be named "${expected}".` });
            }
          },
        };
      },
    },
    "no-cwd-paths": {
      meta: { type: "problem", schema: [] },
      create(context) {
        const message =
          "Runtime paths must not depend on the working directory or the source location (the built server runs from anywhere).";
        return {
          "MemberExpression[object.name='process'][property.name='cwd']"(node) {
            context.report({ node, message });
          },
          "MemberExpression[object.type='MetaProperty'][property.name=/^(dirname|filename)$/]"(node) {
            context.report({ node, message });
          },
          "Identifier[name=/^__(dirname|filename)$/]"(node) {
            context.report({ node, message });
          },
        };
      },
    },
  },
};

export default tseslint.config(
  { ignores: [".output/**", ".tanstack/**", "src/routeTree.gen.ts"] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    ignores: ["node_modules/**"],
    plugins: { unicorn, local },
    rules: {
      "unicorn/filename-case": [
        "error",
        { case: "kebabCase", ignore: [String.raw`^__root\.tsx$`, String.raw`^\$\.ts$`] },
      ],
      "local/tool-name-matches-folder": "error",
      "no-restricted-syntax": ["error", ...toolRules],
      "no-restricted-imports": ["error", { patterns: [parentImports, ormImports] }],
    },
  },
  {
    files: ["src/db/**", "drizzle.config.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [parentImports] }] },
  },
  {
    files: ["src/routes/mcp.ts", "src/routes/health/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [parentImports, ormImports, dbImports] }] },
  },
  {
    files: ["src/service/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: servicePatterns }],
    },
  },
  {
    ignores: ["src/tools/*/index.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...toolRules,
        { selector: defineTool, message: "Define tools in src/tools/<tool-name>/index.ts, not here." },
      ],
    },
  },
  {
    files: ["src/**"],
    ignores: ["**/*.test.ts"],
    rules: { "local/no-cwd-paths": "error" },
  },
  {
    // Everything here ships to the browser; server routes (*.ts with server handlers) are stripped from the client bundle.
    files: [
      "src/domain/**",
      "src/tools/**",
      "src/service/**",
      "src/**/*.tsx",
      "src/admin/**",
      "src/components/**",
      "src/lib/**",
      "src/hooks/**",
    ],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: builtinImports,
          patterns: [parentImports, ormImports, serverImports],
        },
      ],
      "no-restricted-globals": [
        "error",
        {
          name: "Bun",
          message: browserMessage,
        },
      ],
    },
  },
  {
    // The service is browser-safe as well as framework-free; its non-test files get both import rules.
    files: ["src/service/**"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": ["error", { paths: builtinImports, patterns: [...servicePatterns, serverImports] }],
    },
  },
);
