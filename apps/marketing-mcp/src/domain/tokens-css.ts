import type { Brand } from "./brand";
import { paletteEntries, resolvedColors, role } from "./values";

/** Token rules without the font import, for pages that load Poppins themselves (see `htmlDocument`). */
export function tokenRules(brand: Brand): string {
  const { typography, layout } = brand;
  const colors = resolvedColors(brand);
  const palette = paletteEntries(colors).map(([name, step, value]) => `  --tf-${name}-${step}: ${value};`);
  const semantic = colors.roles.map((r) => `  --tf-${r.name}: ${r.value};`);
  const type = typography.scale.map((s) => `  --tf-fs-${s.role}: ${s.size}px;`);
  const spacing = layout.spacing.scale.map((value, i) => `  --tf-s-${i + 1}: ${value}px;`);
  const classes = typography.scale.map((s) => {
    const transform = s.transform ? `\n  text-transform: ${s.transform};` : "";
    return `.tf-${s.role} {
  font: ${s.weight} var(--tf-fs-${s.role}) / ${s.lineHeight} var(--tf-font);
  letter-spacing: ${s.letterSpacing};${transform}
  color: var(--tf-${s.color ?? "text"});
}`;
  });

  return `:root {
${palette.join("\n")}
  --tf-white: ${colors.white};

${semantic.join("\n")}

  --tf-font: ${typography.stack};
${type.join("\n")}

${spacing.join("\n")}

${Object.entries(layout.radius)
  .map(([name, r]) => `  --tf-r-${name}: ${r.value}px;`)
  .join("\n")}

  --tf-slide-w: ${layout.slide.width}px;
  --tf-slide-h: ${layout.slide.height}px;
  --tf-slide-margin: ${layout.slide.margin}px;
}

body {
  font-family: var(--tf-font);
  color: var(--tf-text);
}

${classes.join("\n\n")}
.tf-on-dark {
  color: ${role(brand, "text-on-dark")};
}
`;
}

export const tokensCss = (brand: Brand) => `@import url("${brand.typography.googleFontsUrl}");\n\n${tokenRules(brand)}`;
