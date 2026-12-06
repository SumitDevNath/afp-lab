import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";
import DateField from "../components/afp-lab/fields/DateField";
import YesNoField from "../components/afp-lab/fields/YesNoField";
import TextInputField from "../components/afp-lab/fields/TextInputField";
import ReadOnlyField from "../components/afp-lab/components/ReadOnlyField";
import SectionCard from "../components/afp-lab/components/SectionCard";
import SpecimenHeader from "../components/afp-lab/components/SpecimenHeader";
import { useAFPLabForm } from "../components/afp-lab/hooks/useAFPLabForm";

import {
  AFP_LAB_TITLE,
  AFP_LAB_SUBTITLE,
  DEVELOPMENT_DISCLAIMER,
  SPECIMENS,
  SPECIMEN_FIELD_LABELS,
} from "../components/afp-lab/constants/afpLabConstants";

import { isAFPLabFieldConfiguredRequired } from "../components/afp-lab/constants/fieldRequirements";

import {
  isValidDate,
  isFutureDate,
} from "../components/afp-lab/utils/dateUtils";

import type {
  AFPLabFieldPath,
  AFPLabFormErrors,
} from "../components/afp-lab/types/afpLab.types";

export default function AFPLabDemoPage() {
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,

    updateSpecimenField,
    setErrors,
    resetForm,
  } = useAFPLabForm();

  function isRequired(fieldPath: AFPLabFieldPath, applicable = true): boolean {
    return (
      applicable &&
      isAFPLabFieldConfiguredRequired(fieldPath, fieldRequirements)
    );
  }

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

      const datePath: AFPLabFieldPath = `specimens.${key}.dateReceived`;

      const coldPath: AFPLabFieldPath = `specimens.${key}.cold`;

      const resultPath: AFPLabFieldPath = `specimens.${key}.result`;

      // Date field verification

      if (specimen.dateReceived === "") {
        if (isRequired(datePath)) {
          nextErrors[datePath] = "Date received is required.";
        }
      } else if (!isValidDate(specimen.dateReceived)) {
        nextErrors[datePath] = "Enter a valid date in DD-MM-YYYY format.";
      } else if (isFutureDate(specimen.dateReceived)) {
        nextErrors[datePath] = "Future dates are not allowed.";
      }

      // Yes/No field verification

      if (isRequired(coldPath) && specimen.cold === null) {
        nextErrors[coldPath] = "Please select Yes or No.";
      }

      // Text field verification

      if (isRequired(resultPath) && specimen.result.trim() === "") {
        nextErrors[resultPath] = "Result is required.";
      }
    }

    setErrors(nextErrors);
  }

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
        <Box>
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

        <Alert severity="info">{DEVELOPMENT_DISCLAIMER}</Alert>

        <SectionCard
          title="Reusable Component Verification"
          subtitle="Phase 4 — Context-connected field testing"
          icon={<BiotechOutlinedIcon />}
        >
          <Stack spacing={3}>
            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                },

                gap: 2,
              }}
            >
              <ReadOnlyField
                label="Case ID"
                value={inheritedData.caseIdentification.caseId}
              />

              <ReadOnlyField
                label="Patient Name"
                value={inheritedData.caseIdentification.patientName}
              />
            </Box>

            <Divider />

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, minmax(0, 1fr))",
                },

                gap: 3,
              }}
            >
              {SPECIMENS.map(({ key, label }) => {
                const inheritedSpecimen = inheritedData.specimens[key];

                const specimen = formData.specimens[key];

                const available = inheritedSpecimen.available;

                const datePath: AFPLabFieldPath = `specimens.${key}.dateReceived`;

                const coldPath: AFPLabFieldPath = `specimens.${key}.cold`;

                const resultPath: AFPLabFieldPath = `specimens.${key}.result`;

                return (
                  <Stack
                    key={key}
                    spacing={2}
                    sx={{
                      minWidth: 0,
                    }}
                  >
                    <SpecimenHeader
                      label={label}
                      specimen={inheritedSpecimen}
                    />

                    <ReadOnlyField
                      label="Date Collected"
                      value={inheritedSpecimen.dateCollected}
                    />

                    <DateField
                      id={datePath}
                      label={SPECIMEN_FIELD_LABELS.dateReceived}
                      value={specimen.dateReceived}
                      onChange={(value) =>
                        updateSpecimenField(key, "dateReceived", value)
                      }
                      required={isRequired(datePath, available)}
                      disabled={!available}
                      readOnly={readOnly}
                      error={errors[datePath]}
                    />

                    <YesNoField
                      id={coldPath}
                      label={SPECIMEN_FIELD_LABELS.cold}
                      value={specimen.cold}
                      onChange={(value) =>
                        updateSpecimenField(key, "cold", value)
                      }
                      required={isRequired(coldPath, available)}
                      disabled={!available}
                      readOnly={readOnly}
                      error={errors[coldPath]}
                    />

                    <TextInputField
                      id={resultPath}
                      label={SPECIMEN_FIELD_LABELS.result}
                      value={specimen.result}
                      onChange={(value) =>
                        updateSpecimenField(key, "result", value)
                      }
                      required={isRequired(resultPath, available)}
                      disabled={!available}
                      readOnly={readOnly}
                      error={errors[resultPath]}
                      multiline
                      minRows={2}
                    />
                  </Stack>
                );
              })}
            </Box>

            <Divider />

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
              <Button
                type="button"
                variant="outlined"
                disabled={readOnly}
                onClick={resetForm}
              >
                Reset
              </Button>

              <Button
                type="button"
                variant="contained"
                disabled={readOnly}
                onClick={handleTestValidation}
              >
                Test Validation
              </Button>
            </Stack>
          </Stack>
        </SectionCard>
      </Stack>
    </Container>
  );
}
