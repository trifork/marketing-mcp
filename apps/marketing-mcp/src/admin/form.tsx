import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const { fieldContext, formContext, useFieldContext } = createFormHookContexts();

/** Field errors can be strings (server, custom) or Standard Schema issues (zod). */
export const fieldErrors = (errors: unknown[]) =>
  [
    ...new Set(
      errors.flatMap((e) =>
        typeof e === "string" ? [e] : e && typeof e === "object" && "message" in e ? [String(e.message)] : [],
      ),
    ),
  ].join(" ");

export const fieldId = (name: string) => `field-${name.replaceAll(/[^\w-]/g, "-")}`;

/** Label, control and error message, wired up for screen readers. */
export function FieldShell({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const field = useFieldContext<unknown>();
  const id = fieldId(field.name);
  const error = fieldErrors(field.state.meta.errors);
  return (
    <div className="grid gap-1.5">
      <Label id={`${id}-label`} htmlFor={id}>
        {label}
      </Label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : undefined })}
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function TextField({ label, hint }: { label: string; hint?: ReactNode }) {
  const field = useFieldContext<string>();
  return (
    <FieldShell label={label} hint={hint}>
      {(props) => (
        <Input
          {...props}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
    </FieldShell>
  );
}

function TextAreaField({ label, rows = 3 }: { label: string; rows?: number }) {
  const field = useFieldContext<string>();
  return (
    <FieldShell label={label}>
      {(props) => (
        <Textarea
          {...props}
          rows={rows}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
    </FieldShell>
  );
}

/** Keeps the number type in the brand; an empty input becomes NaN, which validation rejects. */
function NumberField({ label, step = 1, min, max }: { label: string; step?: number; min?: number; max?: number }) {
  const field = useFieldContext<number>();
  return (
    <FieldShell label={label}>
      {(props) => (
        <Input
          {...props}
          type="number"
          step={step}
          min={min}
          max={max}
          value={Number.isNaN(field.state.value) ? "" : field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value === "" ? Number.NaN : e.target.valueAsNumber)}
        />
      )}
    </FieldShell>
  );
}

/** A colour picker plus the hex text; the brand stores uppercase #RRGGBB. */
function ColorField({ label }: { label: string }) {
  const field = useFieldContext<string>();
  const valid = /^#[0-9A-F]{6}$/i.test(field.state.value);
  return (
    <FieldShell label={label}>
      {(props) => (
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label={`${label} picker`}
            className="h-8 w-10 cursor-pointer rounded border bg-transparent"
            value={valid ? field.state.value.toLowerCase() : "#000000"}
            onChange={(e) => field.handleChange(e.target.value.toUpperCase())}
          />
          <Input
            {...props}
            className="w-28 font-mono"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value.toUpperCase())}
          />
        </div>
      )}
    </FieldShell>
  );
}

const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, TextAreaField, NumberField, ColorField },
  formComponents: {},
});

export { useAppForm };
