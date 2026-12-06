import { createTheme } from "@mui/material/styles";
import {
  AFP_LAB_COLORS,
  AFP_LAB_FONT_FAMILY,
} from "../components/afp-lab/constants/afpLabStyles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: AFP_LAB_COLORS.navy,
      light: "#245081",
      dark: "#102b4d",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#00796b",
      light: "#4db6ac",
      dark: "#004d40",
      contrastText: "#ffffff",
    },
    background: { default: "#f8fafc", paper: "#ffffff" },
    text: { primary: "#334155", secondary: "#64748b" },
    divider: AFP_LAB_COLORS.headerBorder,
    error: { main: AFP_LAB_COLORS.error },
    success: { main: "#2e7d32" },
    warning: { main: "#ed6c02" },
  },
  typography: {
    fontFamily: AFP_LAB_FONT_FAMILY,
    h4: { fontSize: "1.5rem", fontWeight: 700, color: AFP_LAB_COLORS.navy },
    h5: { fontSize: "1.25rem", fontWeight: 700, color: AFP_LAB_COLORS.navy },
    h6: { fontSize: "18px", fontWeight: 700, color: AFP_LAB_COLORS.navy },
    subtitle1: {
      fontSize: "16px",
      fontWeight: 700,
      color: AFP_LAB_COLORS.navy,
    },
    body1: { fontSize: "0.875rem", lineHeight: 1.5 },
    body2: { fontSize: "0.875rem", lineHeight: 1.5 },
    caption: { fontSize: "0.75rem", lineHeight: 1.5 },
    button: { fontSize: "0.85rem", fontWeight: 700, textTransform: "none" },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 8 } },
    },
    MuiTextField: {
      defaultProps: { fullWidth: true, size: "small", variant: "outlined" },
    },
    MuiFormControl: { defaultProps: { fullWidth: true, size: "small" } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiFormHelperText: {
      styleOverrides: {
        root: { marginLeft: 0, marginRight: 0, fontSize: "0.75rem" },
      },
    },
    MuiChip: { styleOverrides: { root: { fontSize: "0.75rem" } } },
  },
});

export default theme;
