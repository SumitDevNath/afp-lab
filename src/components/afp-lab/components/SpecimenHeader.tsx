import { Box, Chip, Stack, Typography } from "@mui/material";
import type { AFPInheritedSpecimen } from "../types/afpLab.types";
import { SPECIMEN_UNAVAILABLE_MESSAGE } from "../constants/afpLabConstants";
import { AFP_LAB_COLORS } from "../constants/afpLabStyles";

export interface SpecimenHeaderProps {
  label: string;
  specimen: AFPInheritedSpecimen;
  showSpecimenId?: boolean;
}
export default function SpecimenHeader({
  label,
  specimen,
  showSpecimenId = true,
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
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <Typography
          component="h3"
          sx={{ fontSize: "16px", fontWeight: 700, color: AFP_LAB_COLORS.navy }}
        >
          {label}
        </Typography>
        <Chip
          label={specimen.available ? "Record Available" : "Unavailable"}
          size="small"
          variant="outlined"
          color={specimen.available ? "primary" : "default"}
          sx={{ height: 22, fontSize: "0.7rem" }}
        />
      </Stack>
      {specimen.available ? (
        showSpecimenId && (
          <Typography
            component="div"
            sx={{
              mt: "4px",
              fontSize: "0.72rem",
              color: "#64748b",
              overflowWrap: "anywhere",
            }}
          >
            Specimen ID: {specimen.specimenId}
          </Typography>
        )
      ) : (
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
