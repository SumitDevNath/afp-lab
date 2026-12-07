import { useContext } from "react";
import { AFPLabFormContext } from "../context/AFPLabFormContext";
import type { AFPLabFormContextValue } from "../context/AFPLabFormContext";
export function useAFPLabForm(): AFPLabFormContextValue {
  const context = useContext(AFPLabFormContext);
  if (context === undefined)
    throw new Error("useAFPLabForm must be used inside AFPLabFormProvider.");
  return context;
}
