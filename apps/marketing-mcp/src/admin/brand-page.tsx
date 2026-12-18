import { useSelector } from "@tanstack/react-form";
import { IconsEditor, PhotosEditor, ProseEditors, SlidesEditor, ToolsEditor } from "@/admin/list-editors";
import type { AdminSection } from "@/admin/sections";
import { MarkdownPreview, ToolPreview } from "@/admin/tool-preview";
import { useBrandForm, type BrandForm, type SaveOutcome } from "@/admin/use-brand-form";
import { ColorsEditor, LayoutEditor, TypographyEditor } from "@/admin/value-editors";
import { toolListMarkdown } from "@/admin/tool-list";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Brand } from "@/domain/brand";

function SectionEditor({ slug, form, brand }: { slug: string; form: BrandForm; brand: Brand }) {
  switch (slug) {
    case "colors":
      return <ColorsEditor form={form} brand={brand} />;
    case "typography":
      return <TypographyEditor form={form} brand={brand} />;
    case "layout":
      return <LayoutEditor form={form} brand={brand} />;
    case "icons":
      return <IconsEditor form={form} brand={brand} />;
    case "imagery":
      return <PhotosEditor form={form} />;
    case "slides":
      return <SlidesEditor form={form} brand={brand} />;
    case "tools":
      return <ToolsEditor form={form} brand={brand} />;
    default:
      return null;
  }
}

function Outcome({ outcome }: { outcome: SaveOutcome | undefined }) {
  if (!outcome) return null;
  const warnings = outcome.status === "failed" ? [] : outcome.warnings;
  return (
    <div className="grid gap-2" aria-live="polite">
      {outcome.status === "saved" && (
        <Alert>
          <AlertTitle>Saved. The MCP serves the new values now.</AlertTitle>
        </Alert>
      )}
      {outcome.status === "invalid" && (
        <Alert variant="destructive">
          <AlertTitle>Not saved: fix these first</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {outcome.errors.map((e, i) => (
                <li key={i}>
                  <code>{e.path || "brand"}</code>: {e.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {outcome.status === "failed" && (
        <Alert variant="destructive">
          <AlertTitle>Save not confirmed</AlertTitle>
          <AlertDescription>{outcome.message}</AlertDescription>
        </Alert>
      )}
      {warnings.length > 0 && (
        <Alert>
          <AlertTitle>Warnings</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {warnings.map((w, i) => (
                <li key={i}>
                  <code>{w.path}</code>: {w.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

/** One admin page: its editors, the save bar and the live preview of the tools it affects. */
export function BrandPage({ section, brand }: { section: AdminSection; brand: Brand }) {
  const { form, outcome } = useBrandForm(brand);
  const values = useSelector(form.store, (s) => s.values);
  return (
    <form
      className="grid xl:h-full xl:grid-cols-2 xl:grid-rows-[minmax(0,1fr)]"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <div className="relative px-6 pb-12 xl:overflow-y-auto">
        <div className="grid gap-4">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b bg-background py-3">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-[var(--tf-orange-500)] uppercase">Brand</p>
              <h1 className="text-2xl">{section.title}</h1>
            </div>
            <form.Subscribe selector={(s) => [s.isSubmitting, s.isDirty, s.canSubmit] as const}>
              {([submitting, dirty, canSubmit]) => (
                <div className="flex items-center gap-3">
                  {!canSubmit && <span className="text-sm text-destructive">Fix the marked fields to save</span>}
                  {canSubmit && dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving…" : "Save"}
                  </Button>
                </div>
              )}
            </form.Subscribe>
          </div>
          <p className="text-sm text-muted-foreground">
            {section.summary} Changes show in the preview as you type and go live for everyone when you save.
          </p>
          <Outcome outcome={outcome} />
          <SectionEditor slug={section.slug} form={form} brand={brand} />
          <ProseEditors form={form} brand={values} paths={section.prose} />
        </div>
      </div>
      <aside className="relative bg-muted px-6 pb-12 xl:overflow-y-auto">
        <div className="grid gap-3">
          <div className="pt-3">
            <h2 className="text-lg">Preview</h2>
            <p className="text-sm text-muted-foreground">
              {section.tools.length > 0
                ? "Exactly what an AI assistant receives from a tool, with your unsaved changes. Pick a tool to see other output this page affects."
                : "The tool list as AI apps show it, with your unsaved changes."}
            </p>
          </div>
          {section.tools.length > 0 ? (
            <ToolPreview brand={values} toolNames={section.tools} />
          ) : (
            <MarkdownPreview brand={values} markdown={toolListMarkdown(values)} />
          )}
        </div>
      </aside>
    </form>
  );
}
