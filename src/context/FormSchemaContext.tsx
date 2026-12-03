"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { z } from "zod";
import { getZodRequiredFields } from "@/utils/zod/required-fields";

const FormSchemaContext = createContext<Set<string> | null>(null);

export function FormSchemaProvider({
  schema,
  children,
}: {
  schema: z.ZodTypeAny;
  children: ReactNode;
}) {
  const requiredFields = useMemo(
    () => getZodRequiredFields(schema),
    [schema],
  );

  return (
    <FormSchemaContext.Provider value={requiredFields}>
      {children}
    </FormSchemaContext.Provider>
  );
}

export function useFormRequiredFields() {
  return useContext(FormSchemaContext);
}
