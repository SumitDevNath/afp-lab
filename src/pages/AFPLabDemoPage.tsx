import { useEffect, useRef, useState } from "react";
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
} from "../components/afp-lab";
import { validateDemoInheritedData } from "../components/afp-lab/utils/validateDemoInheritedData";
import {
  AFP_LAB_COLORS,
  AFP_LAB_PAGE_SX,
} from "../components/afp-lab/constants/afpLabStyles";

interface ValidatedSnapshot {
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
    canEditInherited,
  } = useAFPLabForm();
  const [formError, setFormError] = useState<string | null>(null);
  const [validatedSnapshot, setValidatedSnapshot] =
    useState<ValidatedSnapshot | null>(null);
  const [scrollRequest, setScrollRequest] = useState<AFPLabFormErrors | null>(
    null,
  );
  const summaryRef = useRef<HTMLDivElement>(null);
  const handledScrollRequest = useRef<AFPLabFormErrors | null>(null);

  const submissionPrepared =
    !readOnly &&
    validatedSnapshot !== null &&
    validatedSnapshot.formData === formData &&
    validatedSnapshot.inheritedData === inheritedData &&
    validatedSnapshot.fieldRequirements === fieldRequirements &&
    Object.keys(errors).length === 0 &&
    formError === null;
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
    setValidatedSnapshot(null);
    const result = prepareAFPLabPayload({
      formData,
      inheritedData,
      fieldRequirements,
      readOnly,
    });
    const inheritedError = canEditInherited
      ? validateDemoInheritedData(inheritedData)
      : null;
    if (!result.ok || inheritedError !== null) {
      const nextErrors = result.ok ? {} : result.errors;
      setErrors(nextErrors);
      setFormError(inheritedError ?? (result.ok ? null : result.formError));
      setScrollRequest(nextErrors);
      return;
    }
    setErrors({});
    setFormError(null);
    setScrollRequest(null);
    setValidatedSnapshot({ formData, inheritedData, fieldRequirements });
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
          <FormActions readOnly={readOnly} />
        </Stack>
      </Box>
      {/* Live form JSON is displayed continuously, separate from submission status. */}
      <Box sx={{ mt: "16px" }}>
        <JsonPreview formData={formData} inheritedData={inheritedData} />
      </Box>
    </Box>
  );
}
