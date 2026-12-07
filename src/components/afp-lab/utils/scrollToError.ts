import type { AFPLabFieldPath, AFPLabFormErrors } from "../types/afpLab.types";
const FOCUSABLE_SELECTOR =
  'input:not([type="hidden"]):not([disabled]):not([aria-hidden="true"]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';
interface InvalidFieldElement {
  fieldPath: AFPLabFieldPath;
  element: HTMLElement;
}
export function findFirstInvalidField(
  errors: AFPLabFormErrors,
): InvalidFieldElement | null {
  if (typeof document === "undefined") return null;
  const fields: InvalidFieldElement[] = [];
  for (const fieldPath of Object.keys(errors) as AFPLabFieldPath[]) {
    if (!errors[fieldPath]) continue;
    const element = document.getElementById(fieldPath);
    if (!element || element.getClientRects().length === 0) continue;
    fields.push({ fieldPath, element });
  }
  fields.sort((a, b) =>
    a.element === b.element
      ? 0
      : a.element.compareDocumentPosition(b.element) &
          Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
  );
  return fields[0] ?? null;
}
export function scrollToFirstError(
  errors: AFPLabFormErrors,
): AFPLabFieldPath | null {
  const first = findFirstInvalidField(errors);
  if (!first) return null;
  const { fieldPath, element } = first;
  const container =
    element.closest<HTMLElement>(".MuiFormControl-root") ?? element;
  const focusTarget = element.matches(FOCUSABLE_SELECTOR)
    ? element
    : element.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
  focusTarget?.focus({ preventScroll: true });
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  container.scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "center",
    inline: "nearest",
  });
  return fieldPath;
}
