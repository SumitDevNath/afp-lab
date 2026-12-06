import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#1565C0",
      light: "#42A5F5",
      dark: "#0D47A1",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#00796B",
      light: "#4DB6AC",
      dark: "#004D40",
      contrastText: "#FFFFFF",
    },

    background: {
      default: "#F5F7FA",
      paper: "#FFFFFF",
    },

    text: {
      primary: "#1F2937",
      secondary: "#64748B",
    },

    error: {
      main: "#D32F2F",
    },

    success: {
      main: "#2E7D32",
    },

    warning: {
      main: "#ED6C02",
    },

    divider: "#E2E8F0",
  },

  typography: {
    fontFamily: '"Arial", "Helvetica", sans-serif',

    h4: {
      fontWeight: 700,
      fontSize: "1.75rem",
    },

    h5: {
      fontWeight: 600,
      fontSize: "1.4rem",
    },

    h6: {
      fontWeight: 600,
      fontSize: "1.15rem",
    },

    subtitle1: {
      fontWeight: 600,
    },

    body1: {
      fontSize: "0.95rem",
    },

    body2: {
      fontSize: "0.875rem",
    },

    button: {
      fontWeight: 600,
      textTransform: "none",
    },
  },

  shape: {
    borderRadius: 8,
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },

    MuiTextField: {
      defaultProps: {
        fullWidth: true,
        size: "small",
        variant: "outlined",
      },
    },

    MuiFormControl: {
      defaultProps: {
        fullWidth: true,
        size: "small",
      },
    },

    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
    },

    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
          marginRight: 0,
        },
      },
    },
  },
});

export default theme;
