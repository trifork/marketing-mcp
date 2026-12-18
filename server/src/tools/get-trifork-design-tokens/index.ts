import { tokensCss } from "@/domain/tokens-css";
import { defineTool } from "@/tools/define-tool";

export const designTokens = defineTool({
  name: "get_trifork_design_tokens",
  icon: "stack",
  annotations: { readOnlyHint: true, openWorldHint: false },
  render: (brand) => ({
    text: `# Trifork design tokens

Paste this CSS into a \`<style>\` element (or a \`tokens.css\` file) in any HTML output. Use the \`--tf-*\` custom properties instead of hard-coded values, and the \`.tf-*\` classes for type roles.

\`\`\`css
${tokensCss(brand)}\`\`\`
`,
  }),
});
