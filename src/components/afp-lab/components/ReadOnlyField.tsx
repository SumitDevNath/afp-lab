import { useId } from "react";
import { Box } from "@mui/material";
import DateField from "../fields/DateField";
import TextInputField from "../fields/TextInputField";
import { INHERITED_INFORMATION_UNAVAILABLE } from "../constants/afpLabConstants";

export interface ReadOnlyFieldProps {
  id?: string;
  label: string;
  value: string | null | undefined;
  type?: "text" | "date";
  inlineLabel?: boolean;
  onChange?: ((value: string) => void) | undefined;
}

function ignoreChange(): void {}

export default function ReadOnlyField({
  id,
  label,
  value,
  type = "text",
  inlineLabel = false,
  onChange,
}: ReadOnlyFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? `inherited-${generatedId}`;
  const readOnly = onChange === undefined;
  const displayValue = value ?? "";
  const placeholder =
    readOnly && !displayValue.trim()
      ? INHERITED_INFORMATION_UNAVAILABLE
      : undefined;
  return (
    <Box
      sx={{
        minWidth: 0,
        width: "100%",
        "& .MuiOutlinedInput-root.Mui-readOnly": { bgcolor: "#f8fafc" },
      }}
    >
      {type === "date" ? (
        <DateField
          id={fieldId}
          label={label}
          value={displayValue}
          onChange={onChange ?? ignoreChange}
          readOnly={readOnly}
          noFuture
          {...(placeholder !== undefined ? { placeholder } : {})}
        />
      ) : (
        <TextInputField
          id={fieldId}
          label={label}
          value={displayValue}
          onChange={onChange ?? ignoreChange}
          readOnly={readOnly}
          placeholder={placeholder}
          inlineLabel={inlineLabel}
        />
      )}
    </Box>
  );
}
