import { useEffect, useId, useRef, useState } from "react";

import { Alert, Box, Chip, Container, Stack, Typography } from "@mui/material";

import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import {
  // Sections
  CaseIdentificationSection,
  StoolSpecimenSection,
  SpecimenConditionSection,
  SpecimenHandoverSection,

  // Components
  FormActions,
  JsonPreview,
  ValidationSummary,

  // Hooks
  useAFPLabForm,

  // Constants
  AFP_LAB_TITLE,
  AFP_LAB_SUBTITLE,
  DEVELOPMENT_DISCLAIMER,

  // Utilities
  prepareAFPLabPayload,
  scrollToFirstError,
} from "../components/afp-lab";

import type {
  AFPLabFieldPath,
  AFPLabFieldRequirements,
  AFPLabFormData,
  AFPLabFormErrors,
  AFPLabInheritedData,
  AFPLabPayload,
} from "../components/afp-lab";

// ============================================================
// Prepared Submission Snapshot
// ============================================================

interface PreparedSubmission {
  payload: AFPLabPayload;

  formData: AFPLabFormData;

  inheritedData: AFPLabInheritedData;

  fieldRequirements: AFPLabFieldRequirements;
}

// ============================================================
// AFP Laboratory Demo Page
// ============================================================

export default function AFPLabDemoPage() {
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,
    setErrors,
    resetForm,
  } = useAFPLabForm();

  // ----------------------------------------------------------
  // Local UI State
  // ----------------------------------------------------------

  const [formError, setFormError] = useState<string | null>(null);

  const [preparedSubmission, setPreparedSubmission] =
    useState<PreparedSubmission | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);

  const [scrollRequest, setScrollRequest] = useState<AFPLabFormErrors | null>(
    null,
  );

  // ----------------------------------------------------------
  // Refs and IDs
  // ----------------------------------------------------------

  const previewId = useId();

  const summaryRef = useRef<HTMLDivElement>(null);

  const handledScrollRequest = useRef<AFPLabFormErrors | null>(null);

  // ----------------------------------------------------------
  // Current Validated Payload
  // ----------------------------------------------------------
  //
  // A prepared payload remains available only when it belongs
  // to the current editable data, inherited data and field
  // requirements.
  //
  // Context API updates form data immutably, allowing reference
  // comparison to detect changes.
  //
  // ----------------------------------------------------------

  const currentPayload =
    !readOnly &&
    preparedSubmission !== null &&
    preparedSubmission.formData === formData &&
    preparedSubmission.inheritedData === inheritedData &&
    preparedSubmission.fieldRequirements === fieldRequirements &&
    Object.keys(errors).length === 0 &&
    formError === null
      ? preparedSubmission.payload
      : null;

  const submissionPrepared = currentPayload !== null;

  const hasValidationErrors =
    Object.keys(errors).length > 0 || formError !== null;

  // ----------------------------------------------------------
  // Scroll After React Renders Validation Errors
  // ----------------------------------------------------------

  useEffect(() => {
    if (
      readOnly ||
      scrollRequest === null ||
      handledScrollRequest.current === scrollRequest
    ) {
      return;
    }

    handledScrollRequest.current = scrollRequest;

    const focusedField = scrollToFirstError(scrollRequest);

    // Form-level errors do not always have an associated
    // editable field. Navigate to the summary instead.

    if (focusedField === null) {
      summaryRef.current?.focus({
        preventScroll: true,
      });

      summaryRef.current?.scrollIntoView({
        behavior: "auto",
        block: "center",
        inline: "nearest",
      });
    }
  }, [scrollRequest, readOnly]);

  // ----------------------------------------------------------
  // Submit Form
  // ----------------------------------------------------------

  function handleSubmit(): void {
    if (readOnly) {
      return;
    }

    setPreparedSubmission(null);
    setPreviewOpen(false);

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
    // Validation Successful
    // --------------------------------------------------------

    setErrors({});

    setFormError(null);

    setScrollRequest(null);

    setPreparedSubmission({
      payload: result.payload,

      formData,

      inheritedData,

      fieldRequirements,
    });

    // Open the JSON preview after successful preparation.

    setPreviewOpen(true);

    // No API requests, persistent storage or console logging.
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

    setPreparedSubmission(null);

    setPreviewOpen(false);

    setScrollRequest(null);

    handledScrollRequest.current = null;
  }

  // ----------------------------------------------------------
  // Toggle JSON Preview
  // ----------------------------------------------------------

  function handleTogglePreview(): void {
    if (readOnly || currentPayload === null) {
      return;
    }

    setPreviewOpen((previousValue) => !previousValue);
  }

  // ----------------------------------------------------------
  // Navigate to an Individual Invalid Field
  // ----------------------------------------------------------

  function handleErrorFieldClick(fieldPath: AFPLabFieldPath): void {
    if (readOnly) {
      return;
    }

    const message = errors[fieldPath];

    if (!message) {
      return;
    }

    scrollToFirstError({
      [fieldPath]: message,
    });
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
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();

          handleSubmit();
        }}
      >
        <Stack spacing={3}>
          {/* ===============================================
              Page Header
          =============================================== */}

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

          {/* ===============================================
              Development Disclaimer
          =============================================== */}

          <Alert severity="info">{DEVELOPMENT_DISCLAIMER}</Alert>

          {/* ===============================================
              Section A: Case Identification
          =============================================== */}

          <CaseIdentificationSection />

          {/* ===============================================
              Section B: Stool Specimen Collection
          =============================================== */}

          <StoolSpecimenSection />

          {/* ===============================================
              Section C: Condition of Specimens
          =============================================== */}

          <SpecimenConditionSection />

          {/* ===============================================
              Section D: Specimen Handover Information
          =============================================== */}

          <SpecimenHandoverSection />

          {/* ===============================================
              Validation Summary
          =============================================== */}

          {!readOnly && hasValidationErrors && (
            <Box ref={summaryRef} tabIndex={-1}>
              <ValidationSummary
                errors={errors}
                formError={formError}
                onFieldClick={handleErrorFieldClick}
              />
            </Box>
          )}

          {/* ===============================================
              Successful Payload Preparation
          =============================================== */}

          {!readOnly && submissionPrepared && (
            <Alert severity="success" role="status">
              Laboratory payload prepared successfully. All applicable fields
              have passed validation. No data has been submitted to a server.
            </Alert>
          )}

          {/* ===============================================
              Form Actions
          =============================================== */}

          <FormActions
            readOnly={readOnly}
            canPreview={submissionPrepared}
            previewOpen={previewOpen && submissionPrepared}
            previewId={previewId}
            onReset={handleResetForm}
            onTogglePreview={handleTogglePreview}
          />

          {/* ===============================================
              JSON Payload Preview
          =============================================== */}

          {!readOnly && (
            <JsonPreview
              id={previewId}
              open={previewOpen && submissionPrepared}
              payload={currentPayload}
            />
          )}
        </Stack>
      </Box>
    </Container>
  );
}
