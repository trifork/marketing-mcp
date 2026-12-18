import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useState } from "react";
import { FieldShell, fieldErrors, fieldId, useFieldContext } from "@/admin/form";
import { parseProse, proseExtensions, serializeProse } from "@/admin/prose-markdown";
import { TextHints, ValuePicker } from "@/admin/template-text";
import { Button } from "@/components/ui/button";
import type { Brand } from "@/domain/brand";

/**
 * A Markdown field edited as rich text: value chips for `{{key}}`, locked cards for generated blocks and code. The
 * stored Markdown only changes when the text is edited, so opening and saving a page never rewrites it. Default export
 * for React.lazy, so TipTap only loads on pages with prose.
 */
export default function ProseField({ label, brand }: { label: string; brand: Brand }) {
  const field = useFieldContext<string>();
  const [initial] = useState(() => parseProse(field.state.value));
  const editor = useEditor({
    extensions: proseExtensions,
    content: initial.doc,
    immediatelyRender: false,
    onUpdate: ({ editor }) => field.handleChange(serializeProse({ ...initial, doc: editor.getJSON() })),
  });
  const id = fieldId(field.name);
  const invalid = fieldErrors(field.state.meta.errors) !== "";
  // The ProseMirror editable is the control, so it gets the label, error state and error description.
  useEffect(() => {
    editor?.setOptions({
      editorProps: {
        attributes: {
          id,
          class: "prose-editor min-h-24 rounded-b-lg border border-t-0 border-input px-3 py-2 text-sm outline-none",
          "aria-labelledby": `${id}-label`,
          "aria-multiline": "true",
          "aria-invalid": String(invalid),
          ...(invalid ? { "aria-describedby": `${id}-error` } : {}),
          role: "textbox",
        },
      },
    });
  }, [editor, id, invalid]);
  return (
    <FieldShell label={label} hint={<TextHints brand={brand} text={field.state.value} />}>
      {() => (
        <div>
          <div className="flex flex-wrap gap-1 rounded-t-lg border border-input bg-muted/50 p-1" role="toolbar">
            <Button type="button" size="sm" variant="ghost" onClick={() => editor?.chain().focus().toggleBold().run()}>
              Bold
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => editor?.chain().focus().toggleItalic().run()}
            >
              Italic
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
            >
              List
            </Button>
            <ValuePicker
              brand={brand}
              onPick={(key) =>
                editor
                  ?.chain()
                  .focus()
                  .insertContent({ type: "valueChip", attrs: { key, wrap: "" } })
                  .run()
              }
            />
          </div>
          <EditorContent editor={editor} />
        </div>
      )}
    </FieldShell>
  );
}
