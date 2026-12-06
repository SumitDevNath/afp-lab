import { TextField } from "@mui/material";

export interface TextInputFieldProps {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string | undefined;
  helperText?: string | undefined;
  placeholder?: string | undefined;
  multiline?: boolean;
  minRows?: number;
  onChange: (value: string) => void;
}

export default function TextInputField({
  id,
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  readOnly = false,
  error,
  helperText,
  placeholder,
  multiline = false,
  minRows = 2,
}: TextInputFieldProps) {
  return (
    <TextField
      id={id}
      label={label}
      value={value}
      required={required}
      disabled={disabled}
      error={Boolean(error)}
      helperText={error || helperText}
      placeholder={placeholder}
      multiline={multiline}
      {...(multiline ? { minRows } : {})}
      fullWidth
      size="small"
      autoComplete="off"
      onChange={(event) => {
        if (disabled || readOnly) {
          return;
        }

        onChange(event.target.value);
      }}
      slotProps={{
        input: {
          readOnly,
        },

        inputLabel: {
          shrink: true,
        },
      }}
      sx={{
        "& .MuiFormLabel-asterisk": {
          color: "error.main",
        },
      }}
    />
  );
}
