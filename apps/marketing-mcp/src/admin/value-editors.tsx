import type { DeepKeys } from "@tanstack/react-form";
import type { ReactNode } from "react";
import { formatRoleColor, parseRoleColor, roleColorBases } from "@/admin/brand-form";
import { FieldShell, useFieldContext } from "@/admin/form";
import type { BrandForm } from "@/admin/use-brand-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { Brand } from "@/domain/brand";

/** A brand field path; for paths built at runtime from brand keys. */
export type BrandField = DeepKeys<Brand>;

export function Group({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {hint && <CardDescription>{hint}</CardDescription>}
      </CardHeader>
      <CardContent className="grid gap-4">{children}</CardContent>
    </Card>
  );
}

const grid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

/** An editable list of short texts (rules): items can be edited, added and removed. */
export function TextList({ form, name, label }: { form: BrandForm; name: BrandField; label: string }) {
  return (
    <form.Field name={name} mode="array">
      {(list) => (
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">{label}</legend>
          {(list.state.value as string[]).map((_, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="flex-1">
                <form.AppField name={`${name}[${i}]` as BrandField}>
                  {(field) => <field.TextAreaField label={`${label} ${i + 1}`} rows={2} />}
                </form.AppField>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
                onClick={() => list.removeValue(i)}
              >
                Remove
              </Button>
            </div>
          ))}
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Add a ${label.toLowerCase()}`}
              onClick={() => list.pushValue("" as never)}
            >
              Add
            </Button>
          </div>
        </fieldset>
      )}
    </form.Field>
  );
}

/** A role colour: one of the palette steps (or white/black) plus an optional opacity, stored as e.g. "ink 950 90%". */
function RoleColorField({ label, help, bases }: { label: string; help?: string; bases: string[] }) {
  const field = useFieldContext<string>();
  const { base, alpha } = parseRoleColor(field.state.value);
  const options = bases.includes(base) ? bases : [base, ...bases];
  return (
    <FieldShell label={label} help={help}>
      {({ id, ...a11y }) => (
        <div className="flex items-center gap-2">
          <select
            id={id}
            {...a11y}
            className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
            value={base}
            onChange={(e) => field.handleChange(formatRoleColor({ base: e.target.value, alpha }))}
          >
            {options.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <Input
            {...a11y}
            aria-label={`${label} opacity (%)`}
            onBlur={field.handleBlur}
            className="w-20"
            type="number"
            min={1}
            max={100}
            placeholder="100"
            value={alpha ?? ""}
            onChange={(e) =>
              field.handleChange(
                formatRoleColor({ base, alpha: e.target.value === "" ? undefined : e.target.valueAsNumber }),
              )
            }
          />
          <span className="text-xs text-muted-foreground">% opacity</span>
        </div>
      )}
    </FieldShell>
  );
}

export function ColorsEditor({ form, brand }: { form: BrandForm; brand: Brand }) {
  const bases = roleColorBases(brand.colors);
  return (
    <>
      <Group
        title="Palette"
        hint="The exact colour values. Changing one updates every role and text that uses it, so check the preview."
      >
        {Object.entries(brand.colors.scales).map(([scale, steps]) => (
          <fieldset key={scale} className={grid}>
            <legend className="mb-2 text-sm font-medium capitalize">{scale}</legend>
            {Object.keys(steps).map((step) => (
              <form.AppField key={step} name={`colors.scales.${scale}.${step}` as BrandField}>
                {(field) => <field.ColorField label={`${scale} ${step}`} />}
              </form.AppField>
            ))}
          </fieldset>
        ))}
        <form.AppField name="colors.white">{(field) => <field.ColorField label="White" />}</form.AppField>
      </Group>
      <Group
        title="Roles"
        hint="A role is a named job for a colour, such as the accent or body text. Designs use roles, never raw colours."
      >
        {brand.colors.roles.map((role, i) => (
          <div key={role.name} className="grid gap-3 border-b pb-4 last:border-0 sm:grid-cols-2">
            <form.AppField name={`colors.roles[${i}].color`}>
              {() => (
                <RoleColorField
                  label={`Colour for ${role.name}`}
                  bases={bases}
                  help="Pick a palette colour; leave opacity empty for solid."
                />
              )}
            </form.AppField>
            <form.AppField name={`colors.roles[${i}].use`}>
              {(field) => (
                <field.TextField
                  label={`When to use ${role.name}`}
                  help="Shown to AI assistants in the colour guide."
                />
              )}
            </form.AppField>
          </div>
        ))}
      </Group>
      <Group title="Rules" hint="Short do's and don'ts that AI assistants follow. One rule per field.">
        <TextList form={form} name="colors.rules" label="Colour rule" />
      </Group>
    </>
  );
}

function SliderField({ label, min, max, step = 1 }: { label: string; min: number; max: number; step?: number }) {
  const field = useFieldContext<number>();
  return (
    <FieldShell label={label}>
      {(props) => (
        <div className="flex items-center gap-3">
          <Slider
            aria-label={label}
            className="flex-1"
            min={min}
            max={Math.max(max, field.state.value || 0)}
            step={step}
            value={[Number.isFinite(field.state.value) ? field.state.value : min]}
            onValueChange={([value]) => value !== undefined && field.handleChange(value)}
          />
          <Input
            {...props}
            className="w-24"
            type="number"
            step={step}
            value={Number.isNaN(field.state.value) ? "" : field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value === "" ? Number.NaN : e.target.valueAsNumber)}
          />
        </div>
      )}
    </FieldShell>
  );
}

function UppercaseSwitch({ label }: { label: string }) {
  const field = useFieldContext<"uppercase" | undefined>();
  const id = `uppercase-${label.replaceAll(/\W/g, "-")}`;
  return (
    <div className="flex items-center gap-2">
      <Switch
        id={id}
        checked={field.state.value === "uppercase"}
        onCheckedChange={(on) => field.handleChange(on ? "uppercase" : undefined)}
      />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
}

export function TypographyEditor({ form, brand }: { form: BrandForm; brand: Brand }) {
  return (
    <>
      <Group title="Typeface" hint="Change these only if Trifork changes its font. All three must name the same font.">
        <div className={grid}>
          <form.AppField name="typography.family">
            {(field) => <field.TextField label="Font name" help="The name people see, e.g. Poppins." />}
          </form.AppField>
          <form.AppField name="typography.stack">
            {(field) => (
              <field.TextField
                label="Font list for web pages"
                help="The font name plus fallbacks, used in generated HTML and CSS."
              />
            )}
          </form.AppField>
          <form.AppField name="typography.googleFontsUrl">
            {(field) => (
              <field.TextField
                label="Google Fonts link"
                help="Where generated pages and this preview load the font from."
              />
            )}
          </form.AppField>
        </div>
      </Group>
      <Group title="Weights" hint="How thick the letters are: 400 is regular, 500 is medium.">
        {brand.typography.weights.map((w, i) => (
          <div key={i} className={grid}>
            <form.AppField name={`typography.weights[${i}].weight`}>
              {(field) => <field.NumberField label={`Weight ${w.name}`} step={100} min={100} max={900} />}
            </form.AppField>
            <form.AppField name={`typography.weights[${i}].name`}>
              {(field) => <field.TextField label={`Name of weight ${i + 1}`} />}
            </form.AppField>
            <form.AppField name={`typography.weights[${i}].use`}>
              {(field) => <field.TextField label={`Use of ${w.name}`} />}
            </form.AppField>
          </div>
        ))}
      </Group>
      <Group
        title="Type scale"
        hint="One entry per kind of text, from the large display title to small labels. Sizes are for 1920 × 1080 slides."
      >
        {brand.typography.scale.map((s, i) => (
          <fieldset key={s.role} className="grid gap-3 border-b pb-4 last:border-0">
            <legend className="mb-2 font-mono text-sm font-medium">{s.role}</legend>
            <div className={grid}>
              <form.AppField name={`typography.scale[${i}].size`}>
                {() => <SliderField label={`${s.role} size (px)`} min={8} max={160} />}
              </form.AppField>
              <form.AppField name={`typography.scale[${i}].weight`}>
                {(field) => <field.NumberField label={`${s.role} weight`} step={100} min={100} max={900} />}
              </form.AppField>
              <form.AppField name={`typography.scale[${i}].lineHeight`}>
                {(field) => <field.NumberField label={`${s.role} line height`} step={0.05} min={0.5} max={3} />}
              </form.AppField>
              <form.AppField name={`typography.scale[${i}].letterSpacing`}>
                {(field) => <field.TextField label={`${s.role} letter spacing`} />}
              </form.AppField>
              <form.AppField name={`typography.scale[${i}].use`}>
                {(field) => <field.TextField label={`Use of ${s.role}`} />}
              </form.AppField>
              <form.AppField name={`typography.scale[${i}].transform`}>
                {() => <UppercaseSwitch label={`${s.role} in uppercase`} />}
              </form.AppField>
            </div>
          </fieldset>
        ))}
      </Group>
      <Group title="Rules" hint="Short do's and don'ts that AI assistants follow. One rule per field.">
        <TextList form={form} name="typography.rules" label="Typography rule" />
      </Group>
    </>
  );
}

const slideNumbers = [
  ["width", "Width (px)", 640, 3840],
  ["height", "Height (px)", 360, 2160],
  ["margin", "Margin (px)", 0, 240],
  ["columns", "Columns", 1, 24],
  ["gutter", "Gutter (px)", 0, 120],
  ["titleGap", "Title gap (px)", 0, 240],
  ["logoHeight", "Logo height (px)", 8, 200],
] as const;

const slideTexts = [
  ["label", "Label"],
  ["pageNumber", "Page number"],
  ["logo", "Logo"],
  ["closing", "Closing"],
] as const;

export function LayoutEditor({ form, brand }: { form: BrandForm; brand: Brand }) {
  const { layout } = brand;
  return (
    <>
      <Group
        title="Spacing"
        hint="The allowed gaps between elements. Every step should be a multiple of the base unit."
      >
        <div className={grid}>
          <form.AppField name="layout.spacing.unit">
            {() => <SliderField label="Base unit (px)" min={1} max={32} />}
          </form.AppField>
          {layout.spacing.scale.map((_, i) => (
            <form.AppField key={i} name={`layout.spacing.scale[${i}]`}>
              {(field) => <field.NumberField label={`Spacing step ${i + 1} (px)`} min={0} />}
            </form.AppField>
          ))}
        </div>
      </Group>
      <Group
        title="Corner rounding"
        hint="How round corners are, in pixels. The text says which elements use each size."
      >
        {Object.keys(layout.radius).map((name) => (
          <div key={name} className="grid gap-3 sm:grid-cols-2">
            <form.AppField name={`layout.radius.${name as keyof Brand["layout"]["radius"]}.value`}>
              {() => <SliderField label={`Radius ${name} (px)`} min={0} max={name === "pill" ? 9999 : 64} />}
            </form.AppField>
            <form.AppField name={`layout.radius.${name as keyof Brand["layout"]["radius"]}.use`}>
              {(field) => <field.TextField label={`Use of radius ${name}`} />}
            </form.AppField>
          </div>
        ))}
      </Group>
      <Group title="Slides" hint="The slide size and the fixed elements on every slide: label, page number and logo.">
        <div className={grid}>
          {slideNumbers.map(([key, label, min, max]) => (
            <form.AppField key={key} name={`layout.slide.${key}`}>
              {() => <SliderField label={label} min={min} max={max} />}
            </form.AppField>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {slideTexts.map(([key, label]) => (
            <form.AppField key={key} name={`layout.slide.${key}`}>
              {(field) => <field.TextField label={`Slide ${label.toLowerCase()}`} />}
            </form.AppField>
          ))}
        </div>
      </Group>
      <Group
        title="Social posts"
        hint="Post sizes and title sizes. Shorter titles get bigger text: each length limit picks the next title size."
      >
        <div className={grid}>
          {layout.social.titleLengths.map((_, i) => (
            <form.AppField key={i} name={`layout.social.titleLengths[${i}]`}>
              {(field) => (
                <field.NumberField
                  label={`Title length limit ${i + 1} (characters)`}
                  help={`Titles up to this length use title size ${i + 1}.`}
                  min={1}
                />
              )}
            </form.AppField>
          ))}
        </div>
        {layout.social.formats.map((f, i) => (
          <fieldset key={f.name} className="grid gap-3 border-t pt-4">
            <legend className="text-sm font-medium">{f.name}</legend>
            <div className={grid}>
              <form.AppField name={`layout.social.formats[${i}].ratio`}>
                {(field) => <field.TextField label={`${f.name} ratio`} />}
              </form.AppField>
              {(["width", "height", "padding", "bodySize", "metaSize"] as const).map((key) => (
                <form.AppField key={key} name={`layout.social.formats[${i}].${key}`}>
                  {(field) => <field.NumberField label={`${f.name} ${key} (px)`} min={0} />}
                </form.AppField>
              ))}
              {f.titleSizes.map((_, j) => (
                <form.AppField key={j} name={`layout.social.formats[${i}].titleSizes[${j}]`}>
                  {(field) => <field.NumberField label={`${f.name} title size ${j + 1} (px)`} min={1} />}
                </form.AppField>
              ))}
            </div>
            <form.AppField name={`layout.social.formats[${i}].use`}>
              {(field) => <field.TextField label={`Use of ${f.name}`} />}
            </form.AppField>
          </fieldset>
        ))}
      </Group>
      <Group title="Rules" hint="Short do's and don'ts that AI assistants follow. One rule per field.">
        <TextList form={form} name="layout.rules" label="Layout rule" />
      </Group>
    </>
  );
}
