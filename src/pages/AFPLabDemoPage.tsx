import { useEffect, useState } from "react";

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

import SpecimenHandoverSection from "../components/afp-lab/sections/SpecimenHandoverSection";

import { useAFPLabForm } from "../components/afp-lab/hooks/useAFPLabForm";

import {
  AFP_LAB_TITLE,
  AFP_LAB_SUBTITLE,
  DEVELOPMENT_DISCLAIMER,
} from "../components/afp-lab/constants/afpLabConstants";

import { prepareAFPLabPayload } from "../components/afp-lab/utils/payloadUtils";

import { scrollToFirstError } from "../components/afp-lab/utils/scrollToError";

import type {
  AFPLabFormData,
  AFPLabFormErrors,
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
  // Local UI State
  // ----------------------------------------------------------

  const [formError, setFormError] = useState<string | null>(null);

  const [scrollRequest, setScrollRequest] = useState<AFPLabFormErrors | null>(
    null,
  );

  const [validatedFormData, setValidatedFormData] =
    useState<AFPLabFormData | null>(null);

  // ----------------------------------------------------------
  // Validation Feedback
  // ----------------------------------------------------------

  const validationPassed = validatedFormData === formData && formError === null;

  // ----------------------------------------------------------
  // Scroll after errors have been rendered
  // ----------------------------------------------------------

  useEffect(() => {
    if (scrollRequest !== null && !readOnly) {
      scrollToFirstError(scrollRequest);
    }
  }, [scrollRequest, readOnly]);

  // ----------------------------------------------------------
  // Centralized Validation and Payload Preparation
  // ----------------------------------------------------------

  function handleTestValidation(): void {
    if (readOnly) {
      return;
    }

    setValidatedFormData(null);

    const result = prepareAFPLabPayload({
      formData,
      inheritedData,
      fieldRequirements,
      readOnly,
    });

    // --------------------------------------------------------
    // Validation Failed
    // --------------------------------------------------------

    if (!result.ok) {
      setErrors(result.errors);

      setFormError(result.formError);

      setScrollRequest(result.errors);

      return;
    }

    // --------------------------------------------------------
    // Validation Passed
    // --------------------------------------------------------

    setErrors({});

    setFormError(null);

    setScrollRequest(null);

    setValidatedFormData(formData);

    // The validated payload is available as result.payload.
    //
    // JSON preview and final frontend submission handling
    // will be implemented in Phase 9.
    //
    // Do not log patient-related payloads to the console.
    // Do not make API requests in this phase.
  }

  // ----------------------------------------------------------
  // Reset Form
  // ----------------------------------------------------------

  function handleResetForm(): void {
    if (readOnly) {
      return;
    }

    resetForm();

    setFormError(null);

    setScrollRequest(null);

    setValidatedFormData(null);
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
            Form-Level Error
        ================================================= */}

        {!readOnly && formError && <Alert severity="error">{formError}</Alert>}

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
            Section D: Specimen Handover Information
        ================================================= */}

        <SpecimenHandoverSection />

        {/* =================================================
            Validation Feedback
        ================================================= */}

        {!readOnly && validationPassed && (
          <Alert severity="success">
            Validation passed. Laboratory payload prepared successfully. No data
            has been submitted to a server.
          </Alert>
        )}

        {/* =================================================
            Temporary Phase 8 Actions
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
            <Button type="button" variant="outlined" onClick={handleResetForm}>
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
