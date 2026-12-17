import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";
import unicorn from "eslint-plugin-unicorn";
import path from "node:path";

const registerTool = "CallExpression[callee.property.name='registerTool']";
const toolName = `${registerTool} > .arguments:first-child`;
const toolConfig = `${registerTool} > ObjectExpression.arguments:nth-child(2)`;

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
    selector: `${toolConfig}:not(:has(> Property[key.name='description']))`,
    message: "Tools must have a description; it is how agents decide to call them.",
  },
  {
    selector: `${toolConfig}:not(:has(> Property[key.name='icons']))`,
    message: "Tools must declare icons (toolIcons from src/brand); the gallery card shows them.",
  },
  {
    selector: `${toolConfig}:not(:has(Property[key.name='annotations'] Property[key.name='readOnlyHint'] > Literal[raw=/^(true|false)$/]))`,
    message: "Tools must set annotations.readOnlyHint to true or false.",
  },
];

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
  },
};

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    ignores: ["node_modules/**"],
    plugins: { unicorn, local },
    rules: {
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      "local/tool-name-matches-folder": "error",
      "no-restricted-syntax": ["error", ...toolRules],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: String.raw`^\.\./(?!(\.\./)*package\.json$)`,
              message: "Use the @/ alias instead of parent imports.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ["src/tools/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...toolRules,
        { selector: registerTool, message: "Register tools in src/tools/<tool-name>/, not here." },
      ],
    },
  },
);
