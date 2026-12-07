import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { AFP_LAB_BUTTON_SX, AFP_LAB_COLORS } from "../constants/afpLabStyles";

export interface FormActionsProps {
  readOnly: boolean;
}

export default function FormActions({ readOnly }: FormActionsProps) {
  if (readOnly) return null;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: "16px", sm: "20px" },
        borderRadius: "12px",
        borderColor: AFP_LAB_COLORS.cardBorder,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
        }}
      >
        <Typography sx={{ fontSize: "0.78rem", color: "text.secondary" }}>
          Fields marked with{" "}
          <Box component="span" sx={{ color: "error.main", fontWeight: 600 }}>
            *
          </Box>{" "}
          are required.
        </Typography>
        <Button
          type="submit"
          variant="contained"
          sx={{
            ...AFP_LAB_BUTTON_SX,
            minWidth: { sm: 160 },
            bgcolor: AFP_LAB_COLORS.navy,
            "&:hover": { bgcolor: "#245081" },
          }}
        >
          Submit Form
        </Button>
      </Stack>
    </Paper>
  );
}
