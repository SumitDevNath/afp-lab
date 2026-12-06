import type { AFPLabFieldPath, AFPLabFormErrors } from "../types/afpLab.types";

const FOCUSABLE_SELECTOR = [
  'input:not([type="hidden"]):not([disabled])',
  "textarea:not([disabled])",
  "select:not([disabled])",
  "button:not([disabled])",
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(", ");

interface InvalidFieldElement {
  fieldPath: AFPLabFieldPath;

  element: HTMLElement;
}

export function findFirstInvalidField(
  errors: AFPLabFormErrors,
): InvalidFieldElement | null {
  if (typeof document === "undefined") {
    return null;
  }

  const invalidFields: InvalidFieldElement[] = [];

  for (const fieldPath of Object.keys(errors) as AFPLabFieldPath[]) {
    if (!errors[fieldPath]) {
      continue;
    }

    const element = document.getElementById(fieldPath);

    if (!element || element.getClientRects().length === 0) {
      continue;
    }

    invalidFields.push({
      fieldPath,
      element,
    });
  }

  invalidFields.sort((first, second) => {
    if (first.element === second.element) {
      return 0;
    }

    const position = first.element.compareDocumentPosition(second.element);

    if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
      return -1;
    }

    if (position & Node.DOCUMENT_POSITION_PRECEDING) {
      return 1;
    }

    return 0;
  });

  return invalidFields[0] ?? null;
}

export function scrollToFirstError(
  errors: AFPLabFormErrors,
): AFPLabFieldPath | null {
  const firstInvalidField = findFirstInvalidField(errors);

  if (!firstInvalidField) {
    return null;
  }

  const { fieldPath, element } = firstInvalidField;

  const fieldContainer =
    element.closest<HTMLElement>(".MuiFormControl-root") ?? element;

  const focusTarget = element.matches(FOCUSABLE_SELECTOR)
    ? element
    : element.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);

  focusTarget?.focus({
    preventScroll: true,
  });

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  fieldContainer.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",

    block: "center",

    inline: "nearest",
  });

  return fieldPath;
}
