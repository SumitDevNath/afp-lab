import { useEffect, useId, useRef, useState } from "react";
import { Alert, Box, Chip, Stack, Typography } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import {
  StoolSpecimenSection,
  SpecimenConditionSection,
  SpecimenHandoverSection,
  FormActions,
  JsonPreview,
  ValidationSummary,
  useAFPLabForm,
  AFP_LAB_TITLE,
  AFP_LAB_SUBTITLE,
  DEVELOPMENT_DISCLAIMER,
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
import {
  AFP_LAB_COLORS,
  AFP_LAB_PAGE_SX,
} from "../components/afp-lab/constants/afpLabStyles";

interface PreparedSubmission {
  payload: AFPLabPayload;
  formData: AFPLabFormData;
  inheritedData: AFPLabInheritedData;
  fieldRequirements: AFPLabFieldRequirements;
}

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
  const [formError, setFormError] = useState<string | null>(null);
  const [preparedSubmission, setPreparedSubmission] =
    useState<PreparedSubmission | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [scrollRequest, setScrollRequest] = useState<AFPLabFormErrors | null>(
    null,
  );
  const previewId = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const handledScrollRequest = useRef<AFPLabFormErrors | null>(null);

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

  useEffect(() => {
    if (
      readOnly ||
      scrollRequest === null ||
      handledScrollRequest.current === scrollRequest
    )
      return;
    handledScrollRequest.current = scrollRequest;
    if (scrollToFirstError(scrollRequest) === null) {
      summaryRef.current?.focus({ preventScroll: true });
      summaryRef.current?.scrollIntoView({
        behavior: "auto",
        block: "center",
        inline: "nearest",
      });
    }
  }, [scrollRequest, readOnly]);

  function handleSubmit(): void {
    if (readOnly) return;
    setPreparedSubmission(null);
    setPreviewOpen(false);
    const result = prepareAFPLabPayload({
      formData,
      inheritedData,
      fieldRequirements,
      readOnly,
    });
    if (!result.ok) {
      setErrors(result.errors);
      setFormError(result.formError);
      setScrollRequest(result.errors);
      return;
    }
    setErrors({});
    setFormError(null);
    setScrollRequest(null);
    setPreparedSubmission({
      payload: result.payload,
      formData,
      inheritedData,
      fieldRequirements,
    });
    setPreviewOpen(true);
  }

  function handleResetForm(): void {
    if (readOnly) return;
    resetForm();
    setFormError(null);
    setPreparedSubmission(null);
    setPreviewOpen(false);
    setScrollRequest(null);
    handledScrollRequest.current = null;
  }

  function handleTogglePreview(): void {
    if (!readOnly && currentPayload !== null)
      setPreviewOpen((previous) => !previous);
  }

  function handleErrorFieldClick(fieldPath: AFPLabFieldPath): void {
    const message = errors[fieldPath];
    if (!readOnly && message) scrollToFirstError({ [fieldPath]: message });
  }

  return (
    <Box component="main" sx={AFP_LAB_PAGE_SX}>
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <Stack spacing="16px">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              mb: "8px",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="h1"
                sx={{
                  m: 0,
                  color: AFP_LAB_COLORS.navy,
                  fontSize: { xs: "1.25rem", sm: "1.5rem" },
                  fontWeight: 700,
                }}
              >
                {AFP_LAB_TITLE}
              </Typography>
              <Typography
                sx={{ mt: 0.5, fontSize: "0.875rem", color: "#64748b" }}
              >
                {AFP_LAB_SUBTITLE}
              </Typography>
            </Box>
            {readOnly && (
              <Chip
                icon={<LockOutlinedIcon />}
                label="Read-only Mode"
                variant="outlined"
                color="primary"
              />
            )}
          </Stack>
          <Alert
            severity="info"
            variant="outlined"
            sx={{ borderRadius: "8px", fontSize: "0.78rem" }}
          >
            {DEVELOPMENT_DISCLAIMER}
          </Alert>

          {/* Case identification is owned by the host NDSS application. */}
          <StoolSpecimenSection />
          <SpecimenConditionSection />
          <SpecimenHandoverSection />

          {!readOnly && hasValidationErrors && (
            <Box ref={summaryRef} tabIndex={-1}>
              <ValidationSummary
                errors={errors}
                formError={formError}
                onFieldClick={handleErrorFieldClick}
              />
            </Box>
          )}
          {!readOnly && submissionPrepared && (
            <Alert severity="success" role="status" variant="outlined">
              Laboratory payload prepared successfully. All applicable fields
              have passed validation. No data has been submitted to a server.
            </Alert>
          )}
          <FormActions
            readOnly={readOnly}
            canPreview={submissionPrepared}
            previewOpen={previewOpen && submissionPrepared}
            previewId={previewId}
            onReset={handleResetForm}
            onTogglePreview={handleTogglePreview}
          />
          {!readOnly && (
            <JsonPreview
              id={previewId}
              open={previewOpen && submissionPrepared}
              payload={currentPayload}
            />
          )}
        </Stack>
      </Box>
    </Box>
  );
}
