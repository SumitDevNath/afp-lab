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

import SpecimenConditionSection from "../components/afp-lab/sections/SpecimenConditionSection";

import { useAFPLabForm } from "../components/afp-lab/hooks/useAFPLabForm";

import {
  AFP_LAB_TITLE,
  AFP_LAB_SUBTITLE,
  DEVELOPMENT_DISCLAIMER,
  SPECIMENS,
  SPECIMEN_CONDITION_FIELDS,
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
  // Temporary Phase 6 Validation
  // ----------------------------------------------------------
  //
  // Validates the currently implemented laboratory fields.
  //
  // Complete centralized validation will be introduced
  // in Phase 8.
  //
  // ----------------------------------------------------------

  function handleTestValidation(): void {
    if (readOnly) {
      return;
    }

    const nextErrors: AFPLabFormErrors = {};

    for (const { key } of SPECIMENS) {
      const inheritedSpecimen = inheritedData.specimens[key];

      // Unavailable specimens are not applicable.

      if (!inheritedSpecimen.available) {
        continue;
      }

      const specimen = formData.specimens[key];

      // ======================================================
      // Receiving Date Validation
      // ======================================================

      const datePath: SpecimenFieldPath = `specimens.${key}.dateReceived`;

      const dateRequired = isAFPLabFieldConfiguredRequired(
        datePath,
        fieldRequirements,
      );

      const dateReceived = specimen.dateReceived;

      if (dateReceived === "") {
        if (dateRequired) {
          nextErrors[datePath] = "Date received is required.";
        }
      } else if (!isValidDate(dateReceived)) {
        nextErrors[datePath] = "Enter a valid date in DD-MM-YYYY format.";
      } else if (isFutureDate(dateReceived)) {
        nextErrors[datePath] = "Future dates are not allowed.";
      }

      // ======================================================
      // Specimen Condition Validation
      // ======================================================

      for (const field of SPECIMEN_CONDITION_FIELDS) {
        const fieldPath: SpecimenFieldPath = `specimens.${key}.${field.key}`;

        const required = isAFPLabFieldConfiguredRequired(
          fieldPath,
          fieldRequirements,
        );

        const value = specimen[field.key];

        if (required && value === null) {
          nextErrors[fieldPath] = "Please select Yes or No.";
        }
      }

      // ======================================================
      // Laboratory Result Validation
      // ======================================================

      const resultPath: SpecimenFieldPath = `specimens.${key}.result`;

      const resultRequired = isAFPLabFieldConfiguredRequired(
        resultPath,
        fieldRequirements,
      );

      if (resultRequired && specimen.result.trim() === "") {
        nextErrors[resultPath] = "Result is required.";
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
        ================================================= */}

        <SpecimenConditionSection />

        {/* =================================================
            Section D: Specimen Handover
            To be implemented in Phase 7.
        ================================================= */}

        {/* =================================================
            Temporary Phase 6 Actions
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
