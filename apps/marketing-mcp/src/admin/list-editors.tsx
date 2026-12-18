import type { BrandForm } from "@/admin/use-brand-form";
import { type BrandField, Group } from "@/admin/value-editors";
import { lazy, Suspense } from "react";
import { TemplateTextField } from "@/admin/template-text";
import { Button } from "@/components/ui/button";

const LazyProseField = lazy(() => import("@/admin/prose-field"));

/** The rich-text editor (TipTap) is loaded on demand, so pages without prose don't download it. */
function ProseField(props: { label: string; brand: Brand }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading editor…</p>}>
      <LazyProseField {...props} />
    </Suspense>
  );
}
import type { Brand, PhotoCategory } from "@/domain/brand";

export function IconsEditor({ form, brand }: { form: BrandForm; brand: Brand }) {
  return (
    <>
      {(["dark", "light"] as const).map((variant) => (
        <Group
          key={variant}
          title={variant === "dark" ? "Dark icons (for light backgrounds)" : "Light icons (for dark backgrounds)"}
        >
          {brand.icons[variant].map((icon, i) => (
            <div key={icon.name} className="flex items-end gap-3">
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-md ${variant === "light" ? "bg-neutral-900" : "bg-neutral-100"}`}
              >
                <form.Subscribe selector={(s) => s.values.icons[variant][i]?.url}>
                  {(url) => <img src={url} alt="" className="max-h-8 max-w-8" />}
                </form.Subscribe>
              </span>
              <div className="flex-1">
                <form.AppField name={`icons.${variant}[${i}].url`}>
                  {(field) => <field.TextField label={`${variant} icon ${icon.name} URL`} />}
                </form.AppField>
              </div>
            </div>
          ))}
        </Group>
      ))}
    </>
  );
}

export function PhotosEditor({ form }: { form: BrandForm }) {
  return (
    <form.Subscribe selector={(s) => s.values.photos}>
      {(photos) =>
        (Object.keys(photos) as PhotoCategory[]).map((category) => (
          <Group key={category} title={category}>
            <form.AppField name={`photos.${category}.title`}>
              {(field) => <field.TextField label={`Title of ${category}`} />}
            </form.AppField>
            <form.Field name={`photos.${category}.photos`} mode="array">
              {(list) => (
                <fieldset className="grid gap-3">
                  <legend className="mb-1 text-sm font-medium">Photos</legend>
                  {list.state.value.map((photo, i) => (
                    <div key={i} className="flex items-end gap-3">
                      <img src={photo.web} alt="" className="h-14 w-20 shrink-0 rounded-md bg-muted object-cover" />
                      <div className="grid flex-1 gap-2 sm:grid-cols-2">
                        <form.AppField name={`photos.${category}.photos[${i}].web`}>
                          {(field) => <field.TextField label={`${category} photo ${i + 1} web URL`} />}
                        </form.AppField>
                        <form.AppField name={`photos.${category}.photos[${i}].full`}>
                          {(field) => <field.TextField label={`${category} photo ${i + 1} full-size URL`} />}
                        </form.AppField>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Remove ${category} photo ${i + 1}`}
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
                      aria-label={`Add a ${category} photo`}
                      onClick={() => list.pushValue({ web: "", full: "" })}
                    >
                      Add photo
                    </Button>
                  </div>
                </fieldset>
              )}
            </form.Field>
          </Group>
        ))
      }
    </form.Subscribe>
  );
}

const proseLabel = (path: string) =>
  path
    .replace(/^content\./, "")
    .replaceAll(".", " ")
    .replaceAll(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();

/** The page's Markdown fields; component and social guideline sections show their HTML snippets read-only. */
export function ProseEditors({ form, brand, paths }: { form: BrandForm; brand: Brand; paths: readonly string[] }) {
  return paths.map((path) =>
    path === "content.components" || path === "content.socialPostGuidelines" ? (
      <SectionsEditor key={path} form={form} brand={brand} name={path} />
    ) : (
      <Group key={path} title={`Text: ${proseLabel(path)}`}>
        <form.AppField name={path as BrandField}>
          {() => <ProseField label={proseLabel(path)} brand={brand} />}
        </form.AppField>
      </Group>
    ),
  );
}

function SectionsEditor({
  form,
  brand,
  name,
}: {
  form: BrandForm;
  brand: Brand;
  name: "content.components" | "content.socialPostGuidelines";
}) {
  const sections = name === "content.components" ? brand.content.components : brand.content.socialPostGuidelines;
  return (
    <Group title="Sections">
      {sections.map((section, i) =>
        section.kind === "markdown" ? (
          <form.AppField key={i} name={`${name}[${i}].markdown`}>
            {() => <ProseField label={`Section ${i + 1} text`} brand={brand} />}
          </form.AppField>
        ) : section.html.trim() ? (
          <div key={i} className="grid gap-1.5">
            <span className="text-sm font-medium">Section {i + 1}: HTML snippet (locked)</span>
            <pre className="max-h-60 overflow-auto rounded-lg bg-muted p-3 text-xs" aria-readonly="true">
              {section.html}
            </pre>
          </div>
        ) : null,
      )}
    </Group>
  );
}

export function SlidesEditor({ form, brand }: { form: BrandForm; brand: Brand }) {
  return (
    <Group title="Slide layout descriptions">
      {(Object.keys(brand.slides.layouts) as (keyof Brand["slides"]["layouts"])[]).map((layout) => (
        <form.AppField key={layout} name={`slides.layouts.${layout}.description`}>
          {(field) => <field.TextAreaField label={`Layout ${layout}`} rows={2} />}
        </form.AppField>
      ))}
    </Group>
  );
}

export function ToolsEditor({ form, brand }: { form: BrandForm; brand: Brand }) {
  return Object.keys(brand.tools).map((name) => (
    <Group key={name} title={name}>
      <form.AppField name={`tools.${name}.title`}>
        {(field) => <field.TextField label={`${name} title`} />}
      </form.AppField>
      <form.AppField name={`tools.${name}.description`}>
        {() => <TemplateTextField label={`${name} description`} brand={brand} />}
      </form.AppField>
    </Group>
  ));
}
