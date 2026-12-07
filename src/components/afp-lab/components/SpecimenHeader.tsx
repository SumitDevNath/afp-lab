import { Box, Typography } from "@mui/material";
import type { AFPInheritedSpecimen } from "../types/afpLab.types";
import { SPECIMEN_UNAVAILABLE_MESSAGE } from "../constants/afpLabConstants";
import { AFP_LAB_COLORS } from "../constants/afpLabStyles";
import ReadOnlyField from "./ReadOnlyField";

export interface SpecimenHeaderProps {
  label: string;
  specimen: AFPInheritedSpecimen;
  showSpecimenId?: boolean;
  specimenIdFieldId?: string | undefined;
  onSpecimenIdChange?: ((value: string) => void) | undefined;
}

export default function SpecimenHeader({
  label,
  specimen,
  showSpecimenId = true,
  specimenIdFieldId,
  onSpecimenIdChange,
}: SpecimenHeaderProps) {
  return (
    <Box
      sx={{
        px: "12px",
        py: "8px",
        bgcolor: "#f3f7fc",
        border: "1px solid",
        borderColor: AFP_LAB_COLORS.headerBorder,
        borderRadius: "8px",
        minWidth: 0,
      }}
    >
      <Typography
        component="h3"
        sx={{ fontSize: "16px", fontWeight: 700, color: AFP_LAB_COLORS.navy }}
      >
        {label}
      </Typography>
      {/* {showSpecimenId && (
        <Box sx={{ mt: 1 }}>
          <ReadOnlyField {...(specimenIdFieldId ? { id: specimenIdFieldId } : {})} label="Specimen ID" value={specimen.specimenId} inlineLabel
            onChange={specimen.available ? onSpecimenIdChange : undefined} />
        </Box>
      )} */}
      {!specimen.available && (
        <Typography
          component="div"
          sx={{ mt: "4px", fontSize: "0.72rem", color: "#64748b" }}
        >
          {SPECIMEN_UNAVAILABLE_MESSAGE}
        </Typography>
      )}
    </Box>
  );
}
