import { colors, layout, role, typography } from ".";

function buildTokenRules(): string {
  const palette = Object.entries(colors.scales).flatMap(([name, steps]) =>
    Object.entries(steps).map(([step, value]) => `  --tf-${name}-${step}: ${value};`),
  );
  const semantic = colors.roles.map((r) => `  --tf-${r.name}: ${r.value};`);
  const type = typography.scale.map((s) => `  --tf-fs-${s.role}: ${s.size}px;`);
  const spacing = layout.spacing.scale.map((value, i) => `  --tf-s-${i + 1}: ${value}px;`);
  const classes = typography.scale.map((s) => {
    const caps = s.role === "label-spaced" ? `\n  text-transform: uppercase;\n  color: var(--tf-accent);` : "";
    const color = s.role === "caption" ? "var(--tf-text-meta)" : "var(--tf-text)";
    return `.tf-${s.role} {
  font: ${s.weight} var(--tf-fs-${s.role}) / ${s.lineHeight} var(--tf-font);
  letter-spacing: ${s.letterSpacing};
  color: ${color};${caps}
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
  color: ${role("text-on-dark")};
}
`;
}

/** Token rules without the font import, for pages that load Poppins themselves (see `htmlDocument`). */
export const tokenRules = buildTokenRules();

export const tokensCss = `@import url("${typography.googleFontsUrl}");\n\n${tokenRules}`;
