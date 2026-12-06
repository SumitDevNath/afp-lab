import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { AFP_LAB_BUTTON_SX, AFP_LAB_COLORS } from "../constants/afpLabStyles";

export interface FormActionsProps {
  readOnly: boolean;
  canPreview: boolean;
  previewOpen: boolean;
  previewId: string;
  onReset: () => void;
  onTogglePreview: () => void;
}

export default function FormActions({
  readOnly,
  canPreview,
  previewOpen,
  previewId,
  onReset,
  onTogglePreview,
}: FormActionsProps) {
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
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: "0.78rem", color: "text.secondary" }}>
            Fields marked with{" "}
            <Box component="span" sx={{ color: "error.main", fontWeight: 600 }}>
              *
            </Box>{" "}
            are required.
          </Typography>
          <Typography
            component="div"
            sx={{ fontSize: "0.75rem", color: "text.secondary", mt: 0.5 }}
          >
            Frontend validation only. No data will be submitted to a server.
          </Typography>
        </Box>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ justifyContent: "flex-end" }}
        >
          <Button
            type="button"
            variant="outlined"
            color="inherit"
            onClick={onReset}
            sx={AFP_LAB_BUTTON_SX}
          >
            Reset Form
          </Button>
          <Button
            type="button"
            variant="outlined"
            disabled={!canPreview}
            aria-controls={previewId}
            aria-expanded={canPreview && previewOpen}
            onClick={onTogglePreview}
            sx={AFP_LAB_BUTTON_SX}
          >
            {previewOpen && canPreview ? "Hide JSON Preview" : "JSON Preview"}
          </Button>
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
      </Stack>
    </Paper>
  );
}
