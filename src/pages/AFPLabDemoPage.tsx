import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Stack,
  Typography,
} from "@mui/material";

import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import CaseIdentificationSection from "../components/afp-lab/sections/CaseIdentificationSection";

import StoolSpecimenSection from "../components/afp-lab/sections/StoolSpecimenSection";

import { useAFPLabForm } from "../components/afp-lab/hooks/useAFPLabForm";

import {
  AFP_LAB_TITLE,
  AFP_LAB_SUBTITLE,
  DEVELOPMENT_DISCLAIMER,
  SPECIMENS,
} from "../components/afp-lab/constants/afpLabConstants";

import { isAFPLabFieldConfiguredRequired } from "../components/afp-lab/constants/fieldRequirements";

import {
  isValidDate,
  isFutureDate,
} from "../components/afp-lab/utils/dateUtils";

import type {
  AFPLabFormErrors,
  SpecimenFieldPath,
} from "../components/afp-lab/types/afpLab.types";

// ============================================================
// AFP Laboratory Demo Page
// ============================================================

export default function AFPLabDemoPage() {
  const {
    inheritedData,
    formData,
    fieldRequirements,
    readOnly,
    setErrors,
    resetForm,
  } = useAFPLabForm();

  // ----------------------------------------------------------
  // Temporary Receiving Date Validation
  // ----------------------------------------------------------
  //
  // Only for Phase 5 verification.
  //
  // Full chronological and conditional validation
  // will be implemented in Phase 8.
  //
  // ----------------------------------------------------------

  function handleTestValidation(): void {
    if (readOnly) {
      return;
    }

    const nextErrors: AFPLabFormErrors = {};

    for (const { key } of SPECIMENS) {
      const inheritedSpecimen = inheritedData.specimens[key];

      if (!inheritedSpecimen.available) {
        continue;
      }

      const specimen = formData.specimens[key];

      const fieldPath: SpecimenFieldPath = `specimens.${key}.dateReceived`;

      const required = isAFPLabFieldConfiguredRequired(
        fieldPath,
        fieldRequirements,
      );

      const value = specimen.dateReceived;

      if (value === "") {
        if (required) {
          nextErrors[fieldPath] = "Date received is required.";
        }

        continue;
      }

      if (!isValidDate(value)) {
        nextErrors[fieldPath] = "Enter a valid date in DD-MM-YYYY format.";

        continue;
      }

      if (isFutureDate(value)) {
        nextErrors[fieldPath] = "Future dates are not allowed.";
      }
    }

    setErrors(nextErrors);
  }

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------

  return (
    <Container
      component="main"
      maxWidth="lg"
      sx={{
        py: {
          xs: 2,
          sm: 3,
          md: 4,
        },
      }}
    >
      <Stack spacing={3}>
        {/* =================================================
            Page Header
        ================================================= */}

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          spacing={2}
          sx={{
            alignItems: {
              xs: "flex-start",
              sm: "center",
            },

            justifyContent: "space-between",
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                flexShrink: 0,

                display: "flex",
                alignItems: "center",
                justifyContent: "center",

                bgcolor: "primary.main",
                color: "primary.contrastText",
                borderRadius: 2,
              }}
            >
              <BiotechOutlinedIcon fontSize="large" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h4" component="h1">
                {AFP_LAB_TITLE}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  mt: 0.5,
                }}
              >
                {AFP_LAB_SUBTITLE}
              </Typography>
            </Box>
          </Stack>

          {readOnly && (
            <Chip
              icon={<LockOutlinedIcon />}
              label="Read-only Mode"
              variant="outlined"
              color="primary"
            />
          )}
        </Stack>

        {/* =================================================
            Development Disclaimer
        ================================================= */}

        <Alert severity="info">{DEVELOPMENT_DISCLAIMER}</Alert>

        {/* =================================================
            Section A: Case Identification
        ================================================= */}

        <CaseIdentificationSection />

        {/* =================================================
            Section B: Stool Specimen Collection
        ================================================= */}

        <StoolSpecimenSection />

        {/* =================================================
            Section C: Condition of Specimens
            To be implemented in Phase 6.
        ================================================= */}

        {/* =================================================
            Section D: Specimen Handover
            To be implemented in Phase 7.
        ================================================= */}

        {/* =================================================
            Temporary Phase 5 Actions
        ================================================= */}

        {!readOnly && (
          <Stack
            direction={{
              xs: "column",
              sm: "row",
            }}
            spacing={1.5}
            sx={{
              justifyContent: "flex-end",
            }}
          >
            <Button type="button" variant="outlined" onClick={resetForm}>
              Reset Form
            </Button>

            <Button
              type="button"
              variant="contained"
              onClick={handleTestValidation}
            >
              Test Validation
            </Button>
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
