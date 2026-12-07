import { Box, TextField, Typography } from "@mui/material";
import {
  AFP_LAB_FIELD_LABEL_SX,
  AFP_LAB_INPUT_SX,
} from "../constants/afpLabStyles";

export interface TextInputFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string | undefined;
  helperText?: string | undefined;
  placeholder?: string | undefined;
  multiline?: boolean;
  minRows?: number;
  inlineLabel?: boolean;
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
  inlineLabel = false,
}: TextInputFieldProps) {
  return (
    <Box
      sx={{
        minWidth: 0,
        width: "100%",
        ...(inlineLabel
          ? {
              display: "grid",
              gridTemplateColumns: "max-content minmax(0, 1fr)",
              alignItems: "center",
              columnGap: "8px",
            }
          : {}),
      }}
    >
      <Typography
        component="label"
        htmlFor={id}
        sx={{ ...AFP_LAB_FIELD_LABEL_SX, ...(inlineLabel ? { mb: 0 } : {}) }}
      >
        {label}
        {required && (
          <Box
            component="span"
            aria-hidden="true"
            sx={{ ml: "2px", color: "error.main" }}
          >
            *
          </Box>
        )}
      </Typography>
      <TextField
        id={id}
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
        variant="outlined"
        autoComplete="off"
        onChange={(event) => {
          if (!disabled && !readOnly) onChange(event.target.value);
        }}
        slotProps={{
          input: { readOnly },
          formHelperText: error ? { role: "alert" } : {},
        }}
        sx={AFP_LAB_INPUT_SX}
      />
    </Box>
  );
}
