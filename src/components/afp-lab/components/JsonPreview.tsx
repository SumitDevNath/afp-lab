import { Box, Paper, Typography } from "@mui/material";
import type { AFPLabFormData, AFPLabInheritedData, SpecimenKey } from "../types/afpLab.types";
import { AFP_LAB_COLORS } from "../constants/afpLabStyles";

export interface JsonPreviewProps {
  formData: AFPLabFormData;
  inheritedData: AFPLabInheritedData;
}

/**
 * The live preview is for on-screen form state, not for API submission.
 * It intentionally contains all applicable editable inputs, including
 * specimen management fields that are excluded from the submitted payload.
 */
export function getLiveAFPLabValues(
  formData: AFPLabFormData,
  inheritedData: AFPLabInheritedData,
) {
  function specimenValues(key: SpecimenKey) {
    return {
      ...inheritedData.specimens[key],
      ...formData.specimens[key],
    };
  }

  const specimens = {
    specimen1: specimenValues("specimen1"),
    specimen2: specimenValues("specimen2"),
  };

  return {
    specimens,
    deliveredBy: {
      name: inheritedData.deliveredBy?.name ?? "",
      designation: inheritedData.deliveredBy?.designation ?? "",
      signatureReference: inheritedData.deliveredBy?.signatureReference ?? "",
      date: inheritedData.deliveredBy?.date ?? "",
    },
    receivedBy: formData.receivedBy,
  };
}

/** Always visible below the form; updates immediately on any controlled change. */
export default function JsonPreview({ formData, inheritedData }: JsonPreviewProps) {
  const json = JSON.stringify(getLiveAFPLabValues(formData, inheritedData), null, 2);

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label="Laboratory live JSON preview"
      sx={{
        p: { xs: "14px", sm: "16px", md: "20px" },
        borderRadius: "12px",
        borderColor: AFP_LAB_COLORS.cardBorder,
        minWidth: 0,
      }}
    >
      <Typography
        component="h2"
        sx={{ color: AFP_LAB_COLORS.navy, fontSize: "0.95rem", fontWeight: 700, mb: 2 }}
      >
        JSON Preview
      </Typography>
      <Box
        component="pre"
        tabIndex={0}
        aria-label="Live form JSON values"
        sx={{
          m: 0, p: 2,
          bgcolor: "#0f172a", color: "#e2e8f0",
          borderRadius: "8px",
          fontFamily: "Consolas, 'Courier New', monospace",
          fontSize: "0.72rem", lineHeight: 1.55,
          maxHeight: 600, overflow: "auto",
          whiteSpace: "pre-wrap", overflowWrap: "anywhere",
          userSelect: "text",
        }}
      >
        {json}
      </Box>
    </Paper>
  );
}
