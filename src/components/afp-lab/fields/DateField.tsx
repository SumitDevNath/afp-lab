import { useRef } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import { DATE_PLACEHOLDER } from "../constants/afpLabConstants";
import {
  AFP_LAB_FIELD_LABEL_SX,
  AFP_LAB_INPUT_SX,
} from "../constants/afpLabStyles";
import {
  convertDisplayDateToNative,
  convertNativeDateToDisplay,
  getTodayAsNativeDate,
  isFutureDate,
} from "../utils/dateUtils";

export interface DateFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  noFuture?: boolean;
  disableFuture?: boolean;
  error?: string | undefined;
  helperText?: string | undefined;
  placeholder?: string;
  ariaLabel?: string;
  errorMessage?: string | undefined;
}

export default function DateField({
  id,
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  readOnly = false,
  noFuture,
  disableFuture,
  error,
  helperText,
  placeholder = DATE_PLACEHOLDER,
  ariaLabel,
  errorMessage,
}: DateFieldProps) {
  const nativeDateRef = useRef<HTMLInputElement>(null);
  const locked = disabled || readOnly;
  const restrictFuture = noFuture ?? disableFuture ?? false;
  const message = error || errorMessage;
  const accessibleName = ariaLabel ?? label;

  function openCalendar(): void {
    const input = nativeDateRef.current;
    if (!input || locked) return;
    if (restrictFuture) input.max = getTodayAsNativeDate();
    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
        return;
      }
    } catch {}
    input.focus({ preventScroll: true });
    input.click();
  }

  return (
    <Box sx={{ position: "relative", minWidth: 0, width: "100%" }}>
      <Typography component="label" htmlFor={id} sx={AFP_LAB_FIELD_LABEL_SX}>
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
        onChange={(event) => {
          if (!locked) onChange(event.target.value);
        }}
        required={required}
        disabled={disabled}
        error={Boolean(message)}
        helperText={message || helperText}
        placeholder={placeholder}
        autoComplete="off"
        variant="outlined"
        fullWidth
        size="small"
        slotProps={{
          htmlInput: {
            maxLength: 10,
            inputMode: "numeric",
            "aria-label": accessibleName,
          },
          formHelperText: message ? { role: "alert" } : {},
          input: {
            readOnly,
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  type="button"
                  edge="end"
                  size="small"
                  disabled={locked}
                  aria-label={`Open calendar for ${accessibleName}`}
                  onClick={openCalendar}
                >
                  <CalendarMonthOutlinedIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        sx={{ ...AFP_LAB_INPUT_SX, maxWidth: { xs: "100%", md: "190px" } }}
      />
      <Box
        component="input"
        ref={nativeDateRef}
        type="date"
        data-native-date-for={id}
        value={convertDisplayDateToNative(value)}
        max={restrictFuture ? getTodayAsNativeDate() : undefined}
        disabled={locked}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          if (locked) return;
          const next = convertNativeDateToDisplay(event.target.value);
          if (!next || (restrictFuture && isFutureDate(next))) return;
          onChange(next);
        }}
        sx={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "1px",
          height: "1px",
          p: 0,
          border: 0,
          opacity: 0,
          pointerEvents: "none",
        }}
      />
    </Box>
  );
}
