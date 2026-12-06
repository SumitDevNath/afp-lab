import {
  FormControl,
  FormHelperText,
  FormLabel,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { YES_NO_OPTIONS } from "../constants/afpLabConstants";
import {
  AFP_LAB_COLORS,
  AFP_LAB_FIELD_LABEL_SX,
} from "../constants/afpLabStyles";
import type { YesNo } from "../types/afpLab.types";

export interface YesNoFieldProps {
  id: string;
  label: string;
  value: YesNo;
  onChange: (value: YesNo) => void;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string | undefined;
  helperText?: string | undefined;
  hideLabel?: boolean;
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
  const locked = disabled || readOnly;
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
      sx={{ minWidth: 0, m: 0 }}
    >
      {!hideLabel && (
        <FormLabel
          id={labelId}
          component="span"
          sx={{ ...AFP_LAB_FIELD_LABEL_SX, fontSize: "14px" }}
        >
          {label}
        </FormLabel>
      )}
      <ToggleButtonGroup
        exclusive
        value={value}
        size="small"
        disabled={locked}
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : labelId}
        aria-describedby={message ? helperId : undefined}
        aria-invalid={Boolean(error)}
        onChange={(_, next: unknown) => {
          if (!locked && (next === "yes" || next === "no" || next === null))
            onChange(next);
        }}
        sx={{
          display: "flex",
          flexWrap: "nowrap",
          gap: "6px",
          alignSelf: "flex-start",
          maxWidth: "100%",
          "& .MuiToggleButtonGroup-grouped": {
            m: 0,
            border: `1px solid ${error ? AFP_LAB_COLORS.error : "#cbdcf0"} !important`,
            borderRadius: "7px !important",
          },
          "& .MuiToggleButton-root": {
            minWidth: "54px",
            height: "34px",
            px: 1.5,
            py: 0.5,
            color: "#64748b",
            bgcolor: "#ffffff",
            fontSize: "0.75rem",
            fontWeight: 500,
            lineHeight: 1,
            textTransform: "none",
            "&:hover": { bgcolor: "#f8fafc" },
            "&.Mui-selected, &.Mui-selected:hover": {
              color: "#0756c9",
              bgcolor: AFP_LAB_COLORS.selected,
              fontWeight: 600,
              borderColor: `${error ? AFP_LAB_COLORS.error : AFP_LAB_COLORS.selectedBorder} !important`,
            },
            "&.Mui-disabled": { color: "#94a3b8", bgcolor: "#f8fafc" },
            "&.Mui-disabled.Mui-selected": {
              color: "#475569",
              bgcolor: "#e5edf7",
            },
            "&.Mui-focusVisible": {
              outline: `2px solid ${AFP_LAB_COLORS.focus}`,
              outlineOffset: 2,
            },
          },
        }}
      >
        {YES_NO_OPTIONS.map((option) => (
          <ToggleButton key={option.value} value={option.value} type="button">
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {message && (
        <FormHelperText
          id={helperId}
          role={error ? "alert" : undefined}
          sx={{
            m: 0,
            mt: "4px",
            fontSize: "0.75rem",
            overflowWrap: "anywhere",
          }}
        >
          {message}
        </FormHelperText>
      )}
    </FormControl>
  );
}
