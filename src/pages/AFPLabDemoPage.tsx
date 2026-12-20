import { useEffect, useRef, useState } from "react";

import { Alert, Box, Chip, Stack, Typography } from "@mui/material";
import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import {
  StoolSpecimenSection,
  SpecimenHandoverSection,
  FormActions,
  JsonPreview,
  ValidationSummary,
  useAFPLabForm,
  AFP_LAB_TITLE,
  prepareAFPLabPayload,
  scrollToFirstError,
} from "../components/afp-lab";

import LabSpecimenConditionSection from "../components/afp-lab/sections/SpecimenConditionSection";
import SpecimenGuidelines from "../components/afp-lab/sections/SpecimenGuidelines";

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

const REPORT_QUERY_KEY = "afpLabReportId";

function readLocalReportId(): number | null {
  if (!import.meta.env.DEV) return null;

  const raw = new URLSearchParams(window.location.search).get(REPORT_QUERY_KEY);

  if (raw === null || !/^[1-9]\d*$/.test(raw)) {
    return null;
  }

  const id = Number(raw);

  return Number.isSafeInteger(id) ? id : null;
}

function rememberLocalReportId(reportId: number): void {
  if (!import.meta.env.DEV) return;

  const url = new URL(window.location.href);

  url.searchParams.set(REPORT_QUERY_KEY, String(reportId));

  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

export default function AFPLabDemoPage({
  collectedBy,
}: { collectedBy?: string } = {}) {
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

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [uncertainPost, setUncertainPost] = useState(false);

  const [scrollRequest, setScrollRequest] = useState<AFPLabFormErrors | null>(
    null,
  );

  const summaryRef = useRef<HTMLDivElement>(null);

  const handledScrollRequest = useRef<AFPLabFormErrors | null>(null);

  const submissionLock = useRef(false);
  const mounted = useRef(true);
  const pendingHydration = useRef(false);

  const pendingLocalCaseInitialization = useRef(false);

  const baseline = useRef<DataReference | null>(null);

  const live = useRef<DataReference>({
    formData,
    inheritedData,
  });

  live.current = { formData, inheritedData };

  if (baseline.current === null) {
    baseline.current = live.current;
  }

  const localCaseId = import.meta.env.DEV
    ? (import.meta.env.VITE_AFP_LAB_LOCAL_CASE_ID as string | undefined)?.trim()
    : undefined;

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // Supply the synthetic case ID without displaying
  // an additional input in the laboratory form.
  useEffect(() => {
    if (
      !isStandalone ||
      !canEditInherited ||
      !localCaseId ||
      readLocalReportId() !== null ||
      inheritedData.caseIdentification.caseId.trim()
    ) {
      return;
    }

    pendingLocalCaseInitialization.current = true;
    setStandaloneCaseId(localCaseId);
  }, [
    isStandalone,
    canEditInherited,
    localCaseId,
    inheritedData.caseIdentification.caseId,
    setStandaloneCaseId,
  ]);

  useEffect(() => {
    if (
      pendingLocalCaseInitialization.current &&
      inheritedData.caseIdentification.caseId === localCaseId
    ) {
      baseline.current = {
        formData,
        inheritedData,
      };

      pendingLocalCaseInitialization.current = false;
    }
  }, [formData, inheritedData, localCaseId]);

  // Retrieve the report automatically when a valid
  // report ID is present in the standalone URL.
  useEffect(() => {
    if (!isStandalone) return;

    const reportId = readLocalReportId();

    if (reportId === null) return;

    const controller = new AbortController();
    const initial = live.current;

    setIsLoading(true);

    void (async () => {
      try {
        const report = await getAFPLabReport(reportId, controller.signal);

        if (controller.signal.aborted || !mounted.current) {
          return;
        }

        if (
          live.current.formData !== initial.formData ||
          live.current.inheritedData !== initial.inheritedData
        ) {
          setFormError(
            "The form changed while loading. Reload to retrieve the saved report safely.",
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
        setSavedSnapshot(null);
        setUncertainPost(false);

        setErrors({});
        setFormError(null);
        setScrollRequest(null);
      } catch (error: unknown) {
        if (controller.signal.aborted || !mounted.current) {
          return;
        }

        setFormError(
          error instanceof AFPLabApiError
            ? error.message
            : "Unable to load the saved laboratory report.",
        );
      } finally {
        if (!controller.signal.aborted && mounted.current) {
          setIsLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [isStandalone, loadSavedReport, setErrors]);

  useEffect(() => {
    if (!pendingHydration.current) return;

    baseline.current = {
      formData,
      inheritedData,
    };

    pendingHydration.current = false;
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
    if (readOnly || submissionLock.current || busy) {
      return;
    }

    if (uncertainPost && savedReportId === null) {
      setFormError(
        "The previous POST may already be saved. Check reports for this case before trying another submission.",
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
      setFormError(
        isStandalone
          ? "Set VITE_AFP_LAB_LOCAL_CASE_ID in .env.local and restart Vite."
          : "A case reference must be supplied by NDSS.",
      );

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
      setSavedSnapshot(snapshot);
      setUncertainPost(false);

      if (isStandalone) {
        rememberLocalReportId(report.id);
      }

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
            "Update status is uncertain. Reload the saved report to check the latest data.",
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

          <Box
            sx={{
              minWidth: 0,
              display: "grid",
              gap: "10px",
            }}
          >
            <SpecimenGuidelines />
            <StoolSpecimenSection labDemo />
            <LabSpecimenConditionSection
              key={inheritedData.caseIdentification.caseId}
              collectedBy={collectedBy ?? (isStandalone ? "MTEPI" : "")}
            />
            <SpecimenHandoverSection />
          </Box>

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
              Laboratory report saved successfully to the server.
            </Alert>
          )}

          {!readOnly && uncertainPost && savedReportId === null && (
            <Alert severity="warning" variant="outlined">
              The create request may have been saved despite the network error.
              Verify the report through the local API before retrying. No
              automatic duplicate submission will be made.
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
