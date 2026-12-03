import { Children, isValidElement, type ReactNode } from "react";

function getLabelText(label: ReactNode): string | null {
  if (label == null || label === false) return null;
  if (typeof label === "string") {
    const trimmed = label.trim();
    return trimmed || null;
  }
  if (typeof label === "number") return String(label);

  if (isValidElement<{ label?: ReactNode; children?: ReactNode }>(label)) {
    if (label.props.label != null) {
      return getLabelText(label.props.label);
    }
    if (label.props.children != null) {
      return getLabelText(label.props.children);
    }
  }

  if (Array.isArray(label)) {
    const parts = Children.toArray(label)
      .map((child) => getLabelText(child))
      .filter((part): part is string => Boolean(part));
    return parts.length > 0 ? parts.join(" ") : null;
  }

  return null;
}

/** Builds "Enter {label}" when no explicit placeholder is provided. */
export function getFieldPlaceholder(
  label: ReactNode | undefined,
): string | undefined {
  const text = getLabelText(label);
  if (!text) return undefined;
  if (/^enter\s/i.test(text)) return text;

  const normalized = text.charAt(0).toLowerCase() + text.slice(1);
  return `Enter ${normalized}`;
}
