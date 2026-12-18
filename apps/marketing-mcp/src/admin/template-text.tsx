import { useMemo, useRef, useState } from "react";
import { chipOptions, unknownPlaceholders } from "@/admin/brand-form";
import { FieldShell, useFieldContext } from "@/admin/form";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import type { Brand } from "@/domain/brand";
import { literalsIn } from "@/domain/brand-text";

/** Live hints for a template text: unknown placeholders (saving fails) and literal brand values (a warning). */
export function TextHints({ brand, text }: { brand: Brand; text: string }) {
  const unknown = unknownPlaceholders(brand, text);
  const literals = literalsIn(brand, text);
  return (
    <>
      {unknown.length > 0 && (
        <p className="text-destructive">Unknown values: {unknown.map((k) => `{{${k}}}`).join(", ")}</p>
      )}
      {literals.length > 0 && (
        <p className="text-amber-700">
          Literal brand values {literals.map((l) => `"${l}"`).join(", ")}: insert them as values instead.
        </p>
      )}
    </>
  );
}

/** Plain text with `{{key}}` placeholders, such as a tool description; the picker inserts at the cursor. */
export function TemplateTextField({ label, help, brand }: { label: string; help?: string; brand: Brand }) {
  const field = useFieldContext<string>();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const insert = (key: string) => {
    const el = textarea.current;
    const value = field.state.value;
    const at = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    field.handleChange(`${value.slice(0, at)}{{${key}}}${value.slice(end)}`);
  };
  return (
    <FieldShell label={label} help={help} hint={<TextHints brand={brand} text={field.state.value} />}>
      {(props) => (
        <div className="grid gap-1">
          <Textarea
            {...props}
            ref={textarea}
            rows={4}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
          <div>
            <ValuePicker brand={brand} onPick={insert} />
          </div>
        </div>
      )}
    </FieldShell>
  );
}

export function ValuePicker({ brand, onPick }: { brand: Brand; onPick: (key: string) => void }) {
  const [open, setOpen] = useState(false);
  const options = useMemo(() => chipOptions(brand), [brand]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="ghost">
          Insert value…
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search values…" />
          <CommandList>
            <CommandEmpty>No value found.</CommandEmpty>
            <CommandGroup>
              {options.map(({ key, value }) => (
                <CommandItem
                  key={key}
                  value={`${key} ${value}`}
                  onSelect={() => {
                    setOpen(false);
                    onPick(key);
                  }}
                >
                  <span className="font-mono">{key}</span>
                  <span className="ml-auto truncate text-xs text-muted-foreground">{value}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
