import { useState } from "react";

import { IconButton, InputAdornment, Popover, TextField } from "@mui/material";

import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";

import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";

import { DATE_PLACEHOLDER } from "../constants/afpLabConstants";

import { formatDate, parseDate } from "../utils/dateUtils";

export interface DateFieldProps {
  id: string;
  label: string;
  value: string;

  onChange: (value: string) => void;

  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;

  disableFuture?: boolean;

  error?: string | undefined;
  helperText?: string | undefined;
}

export default function DateField({
  id,
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  readOnly = false,
  disableFuture = true,
  error,
  helperText,
}: DateFieldProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const isLocked = disabled || readOnly;
  const calendarOpen = anchorEl !== null && !isLocked;
  const calendarId = `${id}-calendar`;
  const parsedValue = parseDate(value);

  return (
    <>
      <TextField
        id={id}
        label={label}
        value={value}
        required={required}
        disabled={disabled}
        error={Boolean(error)}
        helperText={error || helperText}
        placeholder={DATE_PLACEHOLDER}
        fullWidth
        size="small"
        autoComplete="off"
        onChange={(event) => {
          if (isLocked) {
            return;
          }

          onChange(event.target.value);
        }}
        slotProps={{
          inputLabel: {
            shrink: true,
          },

          input: {
            readOnly,

            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  type="button"
                  size="small"
                  edge="end"
                  disabled={isLocked}
                  aria-label={`Open calendar for ${label}`}
                  aria-haspopup="dialog"
                  aria-expanded={calendarOpen}
                  aria-controls={calendarOpen ? calendarId : undefined}
                  onClick={(event) => {
                    if (!isLocked) {
                      setAnchorEl(event.currentTarget);
                    }
                  }}
                >
                  <CalendarTodayOutlinedIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        sx={{
          "& .MuiFormLabel-asterisk": {
            color: "error.main",
          },
        }}
      />

      <Popover
        open={calendarOpen}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        slotProps={{
          paper: {
            id: calendarId,
            role: "dialog",
            "aria-label": `Calendar for ${label}`,
            sx: {
              maxWidth: "calc(100vw - 32px)",
              overflowX: "auto",
            },
          },
        }}
      >
        <DateCalendar
          value={parsedValue}
          disableFuture={disableFuture}
          disabled={isLocked}
          views={["year", "day"]}
          onChange={(newValue, selectionState) => {
            if (
              isLocked ||
              !newValue ||
              !newValue.isValid() ||
              selectionState !== "finish"
            ) {
              return;
            }

            onChange(formatDate(newValue));
            setAnchorEl(null);
          }}
          sx={{
            maxWidth: "100%",
          }}
        />
      </Popover>
    </>
  );
}
