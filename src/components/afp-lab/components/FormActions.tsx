import { Box, Button } from "@mui/material";
import { AFP_LAB_BUTTON_SX, AFP_LAB_REFERENCE_COLORS as C } from "../constants/afpLabStyles";

export interface FormActionsProps {
  readOnly: boolean;
}

/** Keep the existing submit action; visually align it to the SVG footer. */
export default function FormActions({ readOnly }: FormActionsProps) {
  if (readOnly) return null;
  return (
    <Box sx={{
      display: "flex", justifyContent: "flex-end", alignItems: "center",
      pt: "15px", mt: "3px", borderTop: `1px solid ${C.divider}`,
    }}>
      <Button
        type="submit"
        variant="contained"
        sx={{
          ...AFP_LAB_BUTTON_SX,
          minWidth: { xs: 130, sm: 160 },
          bgcolor: C.blue,
          "&:hover": { bgcolor: "#0D54A8" },
        }}
      >
        Submit Form
      </Button>
    </Box>
  );
}
