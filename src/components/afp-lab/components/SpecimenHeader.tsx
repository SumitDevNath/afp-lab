import { Box, Stack, Typography } from "@mui/material";
import Filter1OutlinedIcon from "@mui/icons-material/Filter1Outlined";
import Filter2OutlinedIcon from "@mui/icons-material/Filter2Outlined";
import type {
  AFPInheritedSpecimen,
  SpecimenNumber,
} from "../types/afpLab.types";
import { SPECIMEN_UNAVAILABLE_MESSAGE } from "../constants/afpLabConstants";
import { AFP_LAB_REFERENCE_COLORS as C } from "../constants/afpLabStyles";
import ReadOnlyField from "./ReadOnlyField";

export interface SpecimenHeaderProps {
  label: string;
  specimenNumber: SpecimenNumber;
  specimen: AFPInheritedSpecimen;
  showSpecimenId?: boolean;
  specimenIdFieldId?: string | undefined;
  onSpecimenIdChange?: ((value: string) => void) | undefined;
}

export default function SpecimenHeader({
  label,
  specimenNumber,
  specimen,
  showSpecimenId = true,
  specimenIdFieldId,
  onSpecimenIdChange,
}: SpecimenHeaderProps) {
  return (
    <Box
      sx={{
        minWidth: 0,
        borderBottom: `1px solid ${C.divider}`,
        pb: 1.5,
        mb: 2,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 1, sm: 1.5 }}
        sx={{
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", flexShrink: 0 }}
        >
          {specimenNumber === 1 ? (
            <Filter1OutlinedIcon
              sx={{ fontSize: 22, color: C.blue }}
              aria-hidden="true"
            />
          ) : (
            <Filter2OutlinedIcon
              sx={{ fontSize: 22, color: C.blue }}
              aria-hidden="true"
            />
          )}
          <Typography
            component="h3"
            sx={{
              fontSize: "14px",
              fontWeight: 700,
              color: C.heading,
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </Typography>
        </Stack>
        {showSpecimenId && (
          <Box
            sx={{ minWidth: 0, width: { xs: "100%", sm: "min(100%, 310px)" } }}
          >
            <ReadOnlyField
              {...(specimenIdFieldId ? { id: specimenIdFieldId } : {})}
              label="Specimen ID"
              value={specimen.specimenId}
              inlineLabel
              onChange={specimen.available ? onSpecimenIdChange : undefined}
            />
          </Box>
        )}
      </Stack>
      {!specimen.available && (
        <Typography sx={{ mt: 1, fontSize: "12px", color: C.muted }}>
          {SPECIMEN_UNAVAILABLE_MESSAGE}
        </Typography>
      )}
    </Box>
  );
}
