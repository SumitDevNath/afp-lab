import { useEffect, useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";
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
  prepareAFPLabPayload,
  scrollToFirstError,
} from "../components/afp-lab";

import SpecimenGuidelines from "../components/afp-lab/components/SpecimenGuidelines";

import type {
  AFPLabFieldPath,
  AFPLabFieldRequirements,
  AFPLabFormData,
  AFPLabFormErrors,
  AFPLabInheritedData,
} from "../components/afp-lab";

import {
  AFPLabApiError,
  createAFPLabReport,
  getAFPLabReport,
  getAFPLabReportsByCase,
  updateAFPLabReport,
} from "../components/afp-lab/api/afpLabApi";

import { buildAFPLabApiPayload } from "../components/afp-lab/utils/apiPayloadAdapter";

import { mapAFPLabApiErrors } from "../components/afp-lab/utils/apiErrorMapper";

import { validateDemoInheritedData } from "../components/afp-lab/utils/validateDemoInheritedData";

import {
  AFP_LAB_PAGE_SX,
  AFP_LAB_REFERENCE_COLORS as C,
} from "../components/afp-lab/constants/afpLabStyles";

interface FormSnapshot {
  formData: AFPLabFormData;
  inheritedData: AFPLabInheritedData;
  fieldRequirements: AFPLabFieldRequirements;
}

type DataReference = Pick<FormSnapshot, "formData" | "inheritedData">;

export default function AFPLabDemoPage() {
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,
    setErrors,
    canEditInherited,
    isStandalone,
    setStandaloneCaseId,
    loadSavedReport,
  } = useAFPLabForm();

  const [formError, setFormError] = useState<string | null>(null);

  const [savedSnapshot, setSavedSnapshot] = useState<FormSnapshot | null>(null);

  const [savedReportId, setSavedReportId] = useState<number | null>(null);

  const [reportIdInput, setReportIdInput] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [uncertainPost, setUncertainPost] = useState(false);

  const [caseCandidates, setCaseCandidates] = useState<number[]>([]);

  const [scrollRequest, setScrollRequest] = useState<AFPLabFormErrors | null>(
    null,
  );

  const summaryRef = useRef<HTMLDivElement>(null);

  const handledScrollRequest = useRef<AFPLabFormErrors | null>(null);

  const submissionLock = useRef(false);

  const loadController = useRef<AbortController | null>(null);

  const mounted = useRef(true);

  const pendingHydration = useRef(false);

  const baseline = useRef<DataReference | null>(null);

  const live = useRef<DataReference>({
    formData,
    inheritedData,
  });

  live.current = {
    formData,
    inheritedData,
  };

  if (baseline.current === null) {
    baseline.current = live.current;
  }

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      loadController.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (pendingHydration.current) {
      baseline.current = {
        formData,
        inheritedData,
      };

      pendingHydration.current = false;
    }
  }, [formData, inheritedData]);

  const savedAndCurrent =
    !readOnly &&
    savedSnapshot !== null &&
    savedSnapshot.formData === formData &&
    savedSnapshot.inheritedData === inheritedData &&
    savedSnapshot.fieldRequirements === fieldRequirements &&
    Object.keys(errors).length === 0 &&
    formError === null;

  const hasValidationErrors =
    Object.keys(errors).length > 0 || formError !== null;

  const busy = isSubmitting || isLoading;

  useEffect(() => {
    if (
      readOnly ||
      scrollRequest === null ||
      handledScrollRequest.current === scrollRequest
    ) {
      return;
    }

    handledScrollRequest.current = scrollRequest;

    if (scrollToFirstError(scrollRequest) === null) {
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

  async function handleSubmit(): Promise<void> {
    if (readOnly || submissionLock.current || isLoading) {
      return;
    }

    if (uncertainPost && savedReportId === null) {
      setFormError(
        "The previous save outcome is uncertain. Check existing reports before creating another one.",
      );

      return;
    }

    submissionLock.current = true;
    setSavedSnapshot(null);

    const result = prepareAFPLabPayload({
      formData,
      inheritedData,
      fieldRequirements,
      readOnly,
    });

    const inheritedError = canEditInherited
      ? validateDemoInheritedData(inheritedData, fieldRequirements)
      : null;

    if (!result.ok || inheritedError !== null) {
      const nextErrors = result.ok ? {} : result.errors;

      setErrors(nextErrors);

      setFormError(inheritedError ?? (result.ok ? null : result.formError));

      setScrollRequest(nextErrors);

      submissionLock.current = false;
      return;
    }

    if (!inheritedData.caseIdentification.caseId.trim()) {
      setFormError("Case ID is required to save this laboratory report.");

      setScrollRequest({});
      submissionLock.current = false;
      return;
    }

    const snapshot: FormSnapshot = {
      formData,
      inheritedData,
      fieldRequirements,
    };

    setErrors({});
    setFormError(null);
    setScrollRequest(null);
    setIsSubmitting(true);

    try {
      const payload = buildAFPLabApiPayload(formData, inheritedData);

      const report =
        savedReportId === null
          ? await createAFPLabReport(payload)
          : await updateAFPLabReport(savedReportId, payload);

      if (!mounted.current) return;

      setSavedReportId(report.id);
      setReportIdInput(String(report.id));
      setSavedSnapshot(snapshot);

      setUncertainPost(false);
      setCaseCandidates([]);

      baseline.current = {
        formData: snapshot.formData,
        inheritedData: snapshot.inheritedData,
      };
    } catch (error: unknown) {
      if (!mounted.current) return;

      if (error instanceof AFPLabApiError) {
        if (error.status === 422 && error.validation !== null) {
          const mapped = mapAFPLabApiErrors(error.validation);

          setErrors(mapped.errors);
          setFormError(mapped.formError);
          setScrollRequest(mapped.errors);
        } else {
          setFormError(error.message);
          setScrollRequest({});
        }

        if (savedReportId === null && error.uncertainWrite) {
          setUncertainPost(true);
        }

        if (savedReportId !== null && error.status === null) {
          setFormError(
            "Update status is uncertain. Reload the report to verify saved values.",
          );
        }
      } else {
        setFormError("Unable to prepare the laboratory request.");
      }
    } finally {
      submissionLock.current = false;

      if (mounted.current) {
        setIsSubmitting(false);
      }
    }
  }

  async function loadReport(reportId: number): Promise<void> {
    if (busy) return;

    const start = live.current;

    const isDirty =
      baseline.current !== null &&
      (start.formData !== baseline.current.formData ||
        start.inheritedData !== baseline.current.inheritedData);

    if (
      isDirty &&
      !window.confirm(
        "Discard unsaved changes and load the saved laboratory report?",
      )
    ) {
      return;
    }

    const controller = new AbortController();

    loadController.current?.abort();
    loadController.current = controller;

    setIsLoading(true);
    setFormError(null);

    try {
      const report = await getAFPLabReport(reportId, controller.signal);

      if (!mounted.current || controller.signal.aborted) {
        return;
      }

      if (
        live.current.formData !== start.formData ||
        live.current.inheritedData !== start.inheritedData
      ) {
        setFormError(
          "The form changed during retrieval. Please retry to avoid losing edits.",
        );

        return;
      }

      const conflict = loadSavedReport(report);

      if (conflict) {
        setFormError(conflict);
        return;
      }

      pendingHydration.current = true;

      setSavedReportId(report.id);
      setReportIdInput(String(report.id));

      setUncertainPost(false);
      setCaseCandidates([]);
      setSavedSnapshot(null);

      setErrors({});
      setScrollRequest(null);
    } catch (error: unknown) {
      if (mounted.current && !controller.signal.aborted) {
        setFormError(
          error instanceof AFPLabApiError
            ? error.message
            : "Unable to retrieve the report.",
        );
      }
    } finally {
      if (loadController.current === controller) {
        loadController.current = null;
      }

      if (mounted.current) {
        setIsLoading(false);
      }
    }
  }

  async function lookUpCaseReports(): Promise<void> {
    if (busy) return;

    const caseId = inheritedData.caseIdentification.caseId.trim();

    if (!caseId) {
      setFormError("Enter the case ID before checking saved reports.");
      return;
    }

    setIsLoading(true);

    try {
      const page = await getAFPLabReportsByCase(caseId, { limit: 100 });

      if (!mounted.current) return;

      setCaseCandidates(page.items.map((item) => item.id));

      setFormError(
        page.total > page.items.length
          ? "More reports exist. Use the API documentation to review additional results before retrying."
          : page.total === 0
            ? "No saved report was found for this case. A previous POST outcome may still be uncertain."
            : "Select a report ID below to load it. Multiple reports can share a case ID.",
      );
    } catch (error: unknown) {
      if (mounted.current) {
        setFormError(
          error instanceof AFPLabApiError
            ? error.message
            : "Report lookup failed.",
        );
      }
    } finally {
      if (mounted.current) {
        setIsLoading(false);
      }
    }
  }

  function handleErrorFieldClick(fieldPath: AFPLabFieldPath): void {
    const message = errors[fieldPath];

    if (!readOnly && message) {
      scrollToFirstError({
        [fieldPath]: message,
      });
    }
  }

  return (
    <Box
      component="main"
      sx={{
        ...AFP_LAB_PAGE_SX,
        bgcolor: C.page,
      }}
    >
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
      >
        <Stack spacing={{ xs: "16px", md: "22px" }}>
          <Stack
            direction="row"
            spacing={2}
            sx={{
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Stack
              direction="row"
              spacing={2}
              sx={{
                alignItems: "flex-start",
                minWidth: 0,
              }}
            >
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  flexShrink: 0,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: C.badgeBackground,
                }}
              >
                <BiotechOutlinedIcon
                  sx={{
                    color: C.blue,
                    fontSize: 24,
                  }}
                  aria-hidden="true"
                />
              </Box>

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h1"
                  sx={{
                    m: 0,
                    fontSize: {
                      xs: "20px",
                      sm: "24px",
                    },
                    lineHeight: 1.25,
                    fontWeight: 700,
                    color: C.heading,
                  }}
                >
                  {AFP_LAB_TITLE}
                </Typography>

                <Typography
                  sx={{
                    mt: 0.5,
                    color: C.muted,
                    fontSize: "14px",
                  }}
                >
                  Acute Flaccid Paralysis
                </Typography>

                <Typography
                  sx={{
                    mt: 1.5,
                    color: C.muted,
                    fontSize: "13px",
                  }}
                >
                  Specimen receiving, condition assessment and laboratory
                  results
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

          <SpecimenGuidelines />

          {import.meta.env.DEV && (
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              {isStandalone && canEditInherited && (
                <TextField
                  label="Local test case ID"
                  size="small"
                  value={inheritedData.caseIdentification.caseId}
                  onChange={(event) => setStandaloneCaseId(event.target.value)}
                  slotProps={{
                    htmlInput: { maxLength: 80 },
                  }}
                  disabled={busy}
                  sx={{ minWidth: 230 }}
                />
              )}

              <TextField
                label="Saved report ID"
                size="small"
                type="number"
                value={reportIdInput}
                onChange={(event) => setReportIdInput(event.target.value)}
                slotProps={{
                  htmlInput: {
                    min: 1,
                    step: 1,
                  },
                }}
                disabled={busy}
                sx={{ width: 170 }}
              />

              <Button
                variant="outlined"
                disabled={
                  busy ||
                  !Number.isSafeInteger(Number(reportIdInput)) ||
                  Number(reportIdInput) <= 0
                }
                onClick={() => void loadReport(Number(reportIdInput))}
              >
                {isLoading ? "Loading..." : "Load report"}
              </Button>
            </Box>
          )}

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

          {readOnly && formError && <Alert severity="error">{formError}</Alert>}

          {!readOnly && savedAndCurrent && (
            <Alert severity="success" role="status" variant="outlined">
              Laboratory report saved successfully to the server. Report ID:{" "}
              {savedReportId}.
            </Alert>
          )}

          {!readOnly && uncertainPost && savedReportId === null && (
            <Alert severity="warning" variant="outlined">
              The previous create request may have been saved. Do not send
              another POST until you check existing reports.
              <Box
                sx={{
                  mt: 1,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Button
                  size="small"
                  variant="outlined"
                  disabled={busy}
                  onClick={() => void lookUpCaseReports()}
                >
                  Check case reports
                </Button>

                <Button
                  size="small"
                  variant="text"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        "A new POST could create a duplicate laboratory report. Allow a manual retry?",
                      )
                    ) {
                      setUncertainPost(false);
                      setCaseCandidates([]);
                      setFormError(null);
                    }
                  }}
                >
                  Allow manual retry
                </Button>
              </Box>
              {caseCandidates.length > 0 && (
                <Box
                  sx={{
                    mt: 1,
                    display: "flex",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  {caseCandidates.map((id) => (
                    <Button
                      key={id}
                      size="small"
                      variant="outlined"
                      onClick={() => void loadReport(id)}
                    >
                      Load report #{id}
                    </Button>
                  ))}
                </Box>
              )}
            </Alert>
          )}

          <FormActions readOnly={readOnly} isSubmitting={busy} />
        </Stack>
      </Box>

      <Box sx={{ mt: "18px" }}>
        <JsonPreview formData={formData} inheritedData={inheritedData} />
      </Box>
    </Box>
  );
}
