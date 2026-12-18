import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { fieldName } from "@/admin/brand-form";
import { useAppForm } from "@/admin/form";
import { brandQuery } from "@/admin/brand-query";
import { brandSchema, type Brand } from "@/domain/brand";
import type { Issue } from "@/domain/brand-text";
import { saveBrand } from "@/server-fns/brand";

export type SaveOutcome =
  | { status: "saved"; warnings: Issue[] }
  | { status: "invalid"; errors: Issue[]; warnings: Issue[] }
  | { status: "failed"; message: string };

/**
 * The whole brand as one form: a page edits its part, and saving sends the whole brand. Rule errors from the service
 * land on their fields; a successful save resets the form to the stored brand.
 */
export function useBrandForm(brand: Brand) {
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<SaveOutcome>();
  const save = useMutation({ mutationFn: (value: Brand) => saveBrand({ data: { brand: value } }) });

  const form = useAppForm({
    defaultValues: brand,
    validators: {
      onChange: brandSchema,
      onSubmitAsync: async ({ value }) => {
        setOutcome(undefined);
        try {
          const result = await save.mutateAsync(value);
          if (result.ok) {
            queryClient.setQueryData(brandQuery.queryKey, result.brand);
            setOutcome({ status: "saved", warnings: result.warnings });
            return undefined;
          }
          setOutcome({ status: "invalid", errors: result.errors, warnings: result.warnings });
          return {
            form: "The brand was not saved.",
            fields: Object.fromEntries(result.errors.map((e) => [fieldName(e.path, value), e.message])),
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          setOutcome({ status: "failed", message });
          return { form: message };
        }
      },
    },
    onSubmit: () => form.reset(queryClient.getQueryData(brandQuery.queryKey)),
  });
  return { form, outcome };
}

export type BrandForm = ReturnType<typeof useBrandForm>["form"];
