import { Box, Button, CircularProgress } from "@mui/material";

import {
  AFP_LAB_BUTTON_SX,
  AFP_LAB_REFERENCE_COLORS as C,
} from "../constants/afpLabStyles";

export interface FormActionsProps {
  readOnly: boolean;
  isSubmitting?: boolean;
}

/** Existing action area, with submission loading state. */
export default function FormActions({
  readOnly,
  isSubmitting = false,
}: FormActionsProps) {
  if (readOnly) return null;

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        pt: "15px",
        mt: "3px",
        borderTop: `1px solid ${C.divider}`,
      }}
    >
      <Button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        variant="contained"
        sx={{
          ...AFP_LAB_BUTTON_SX,
          minWidth: { xs: 130, sm: 160 },
          bgcolor: C.blue,
          "&:hover": {
            bgcolor: "#0D54A8",
          },
        }}
      >
        {isSubmitting ? (
          <>
            <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />
            Saving...
          </>
        ) : (
          "Submit Form"
        )}
      </Button>
    </Box>
  );
}
