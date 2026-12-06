import {
  FormControl,
  FormHelperText,
  FormLabel,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";

import { YES_NO_OPTIONS } from "../constants/afpLabConstants";

import type { YesNo } from "../types/afpLab.types";

export interface YesNoFieldProps {
  id: string;
  label: string;
  value: YesNo;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string | undefined;
  helperText?: string | undefined;
  hideLabel?: boolean;
  onChange: (value: YesNo) => void;
}

export default function YesNoField({
  id,
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  readOnly = false,
  error,
  helperText,
  hideLabel = false,
}: YesNoFieldProps) {
  const isLocked = disabled || readOnly;

  const labelId = `${id}-label`;
  const helperId = `${id}-helper`;

  const message = error || helperText;

  return (
    <FormControl
      id={id}
      required={required}
      error={Boolean(error)}
      disabled={disabled}
      fullWidth
      sx={{
        minWidth: 0,
      }}
    >
      {!hideLabel && (
        <FormLabel
          id={labelId}
          component="span"
          sx={{
            mb: 0.75,
            fontSize: "0.875rem",
            fontWeight: 500,

            "& .MuiFormLabel-asterisk": {
              color: "error.main",
            },
          }}
        >
          {label}
        </FormLabel>
      )}

      <ToggleButtonGroup
        value={value}
        exclusive
        color="primary"
        size="small"
        disabled={isLocked}
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : labelId}
        aria-describedby={message ? helperId : undefined}
        aria-invalid={Boolean(error)}
        onChange={(_, newValue: unknown) => {
          if (isLocked) {
            return;
          }

          if (newValue === "yes" || newValue === "no" || newValue === null) {
            onChange(newValue);
          }
        }}
        sx={{
          width: "100%",

          "& .MuiToggleButton-root": {
            flex: 1,
            minWidth: 0,
            py: 0.75,
            fontWeight: 600,
            textTransform: "none",
          },

          ...(error
            ? {
                "& .MuiToggleButton-root": {
                  borderColor: "error.main",
                },
              }
            : {}),
        }}
      >
        {YES_NO_OPTIONS.map((option) => (
          <ToggleButton key={option.value} value={option.value} type="button">
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {message && <FormHelperText id={helperId}>{message}</FormHelperText>}
    </FormControl>
  );
}
