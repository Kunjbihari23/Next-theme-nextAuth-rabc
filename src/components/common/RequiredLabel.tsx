import type { ReactNode } from "react";

type FieldLabelProps = {
  label: ReactNode;
  required?: boolean;
};

/** Label with an optional red required asterisk (after the label text). */
export function FieldLabel({ label, required = false }: FieldLabelProps) {
  if (label == null || label === false) return null;

  return (
    <span className="inline-flex items-center gap-0.5">
      <span>{label}</span>
      {required ? (
        <span
          className="text-[0.7rem] leading-none text-destructive dark:text-red-400"
          aria-hidden="true"
        >
          *
        </span>
      ) : null}
    </span>
  );
}

/** @deprecated Prefer plain `label` on form fields inside `FormSchemaProvider`. */
export const RequiredLabel = ({ label }: { label: ReactNode }) => (
  <FieldLabel label={label} required />
);
