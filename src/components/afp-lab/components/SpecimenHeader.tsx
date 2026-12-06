import { Box, Chip, Stack, Typography } from "@mui/material";

import type { AFPInheritedSpecimen } from "../types/afpLab.types";

import { SPECIMEN_UNAVAILABLE_MESSAGE } from "../constants/afpLabConstants";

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
        p: 1.5,
        bgcolor: "background.default",
        borderRadius: 1,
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
        <Typography variant="subtitle1" component="h3">
          {label}
        </Typography>

        <Chip
          label={specimen.available ? "Record Available" : "Unavailable"}
          size="small"
          color={specimen.available ? "primary" : "default"}
          variant="outlined"
        />
      </Stack>

      {specimen.available ? (
        showSpecimenId && (
          <Typography
            variant="caption"
            component="div"
            sx={{
              mt: 0.5,
              color: "text.secondary",
              overflowWrap: "anywhere",
            }}
          >
            Specimen ID: {specimen.specimenId}
          </Typography>
        )
      ) : (
        <Typography
          variant="caption"
          component="div"
          sx={{
            mt: 0.5,
            color: "text.secondary",
          }}
        >
          {SPECIMEN_UNAVAILABLE_MESSAGE}
        </Typography>
      )}
    </Box>
  );
}
