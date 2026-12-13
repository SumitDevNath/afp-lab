import type { SxProps, Theme } from "@mui/material/styles";

export const AFP_LAB_FONT_FAMILY =
  'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const AFP_LAB_COLORS = {
  navy: "#173b69",
  icon: "#1752a0",
  focus: "#2563eb",
  selected: "#eef5ff",
  selectedBorder: "#216fed",
  cardBorder: "#d4e2ef",
  headerBorder: "#dce7f2",
  inputBorder: "#b9c8d8",
  inputHover: "#8ca6c1",
  error: "#d32f2f",
  muted: "#64748b",
} as const;

export const AFP_LAB_PAGE_SX = {
  boxSizing: "border-box",
  "& *, & *::before, & *::after": { boxSizing: "border-box" },
  fontFamily: AFP_LAB_FONT_FAMILY,
  lineHeight: 1.5,
  mx: "auto",
  width: "100%",
  // The page fills its NDSS host container, capped at 80% of the 1440px reference.
  maxWidth: "1152px",
  px: "12px",
  py: "20px",
  "@media (min-width: 640px)": { px: "20px" },
  "@media (min-width: 1024px)": { py: "26px" },
} satisfies SxProps<Theme>;

export const AFP_LAB_FIELD_LABEL_SX = {
  display: "block",
  fontSize: "12px",
  fontWeight: 600,
  color: "#334155",
  mb: "6px",
  lineHeight: 1.5,
  "&.Mui-focused": { color: AFP_LAB_COLORS.navy },
  "& .MuiFormLabel-asterisk": { color: AFP_LAB_COLORS.error },
} satisfies SxProps<Theme>;

export const AFP_LAB_INPUT_SX = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    minHeight: "38px",
    borderRadius: "8px",
    bgcolor: "#ffffff",
    fontSize: "0.78rem",
    fontWeight: 400,
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: AFP_LAB_COLORS.inputBorder,
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: AFP_LAB_COLORS.inputHover,
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: AFP_LAB_COLORS.focus,
    },
    "&.Mui-error .MuiOutlinedInput-notchedOutline, &.Mui-error:hover .MuiOutlinedInput-notchedOutline, &.Mui-error.Mui-focused .MuiOutlinedInput-notchedOutline":
      {
        borderColor: AFP_LAB_COLORS.error,
      },
    "&.Mui-disabled": { bgcolor: "#f8fafc" },
  },
  "& .MuiOutlinedInput-input:not(textarea)": {
    py: "8px",
    px: "12px",
    fontSize: "0.78rem",
  },
  "& input::placeholder": { color: "#94a3b8", opacity: 1 },
  "& .MuiFormHelperText-root": {
    m: 0,
    mt: "4px",
    fontSize: "0.75rem",
    lineHeight: 1.5,
    overflowWrap: "anywhere",
  },
} satisfies SxProps<Theme>;

export const AFP_LAB_BUTTON_SX = {
  minHeight: "44px",
  borderRadius: "8px",
  px: 3,
  fontSize: "0.85rem",
  fontWeight: 700,
  textTransform: "none",
} satisfies SxProps<Theme>;

/** Presentation-only tokens from AFP_Laboratory_Module.svg.
 *  Do not replace AFP_LAB_COLORS used by YesNoField: its design is unchanged.
 */
export const AFP_LAB_REFERENCE_COLORS = {
  page: "#F5F7FA",
  heading: "#1F2937",
  body: "#334155",
  muted: "#475569",
  blue: "#1565C0",
  badgeBackground: "#E3F2FD",
  border: "#DCE3EA",
  divider: "#E5E7EB",
  inputBorder: "#BCCBDD",
  paper: "#FFFFFF",
} as const;

export const AFP_LAB_SPECIMEN_CARD_SX = {
  bgcolor: AFP_LAB_REFERENCE_COLORS.paper,
  border: `1px solid ${AFP_LAB_REFERENCE_COLORS.border}`,
  borderRadius: "12px",
  boxShadow: "none",
  p: { xs: "14px", sm: "16px", md: "20px" },
  minWidth: 0,
  // Responsive card-local labels when mounted inside a narrow NDSS panel.
  containerType: "inline-size",
  height: "100%",
} satisfies SxProps<Theme>;

export const AFP_LAB_TWO_COLUMN_GRID_SX = {
  display: "grid",
  // Prevent two specimen cards being squeezed by a host-portal sidebar.
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 430px), 1fr))",
  gap: { xs: "13px", md: "16px" },
  alignItems: "stretch",
  minWidth: 0,
} satisfies SxProps<Theme>;
