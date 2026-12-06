import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import {
  SPECIMENS,
  SPECIMEN_CONDITION_FIELDS,
  SPECIMEN_FIELD_LABELS,
  RECEIVING_PERSONNEL_FIELD_LABELS,
} from "../constants/afpLabConstants";

import type {
  AFPLabFieldPath,
  AFPLabFormErrors,
  SpecimenField,
  ReceivingPersonnelField,
} from "../types/afpLab.types";

export interface ValidationSummaryProps {
  errors: AFPLabFormErrors;

  formError: string | null;

  onFieldClick: (fieldPath: AFPLabFieldPath) => void;
}

interface ValidationSummaryField {
  path: AFPLabFieldPath;
  label: string;
}

const SPECIMEN_SUMMARY_FIELDS: readonly SpecimenField[] = [
  "dateReceived",

  ...SPECIMEN_CONDITION_FIELDS.map(({ key }) => key),

  "result",
];

const RECEIVING_SUMMARY_FIELDS: readonly ReceivingPersonnelField[] = [
  "name",
  "designation",
  "signature",
  "date",
];

const VALIDATION_SUMMARY_FIELDS: readonly ValidationSummaryField[] = [
  ...SPECIMEN_SUMMARY_FIELDS.flatMap((field) =>
    SPECIMENS.map(
      ({ key, label }): ValidationSummaryField => ({
        path: `specimens.${key}.${field}`,

        label: `${label} — ${SPECIMEN_FIELD_LABELS[field]}`,
      }),
    ),
  ),

  ...RECEIVING_SUMMARY_FIELDS.map(
    (field): ValidationSummaryField => ({
      path: `receivedBy.${field}`,

      label: `Person Receiving Specimen — ${RECEIVING_PERSONNEL_FIELD_LABELS[field]}`,
    }),
  ),
];

export default function ValidationSummary({
  errors,
  formError,
  onFieldClick,
}: ValidationSummaryProps) {
  const invalidFields = VALIDATION_SUMMARY_FIELDS.filter(({ path }) =>
    Boolean(errors[path]),
  );

  const errorCount = invalidFields.length;

  if (errorCount === 0 && formError === null) {
    return null;
  }

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label="Form validation summary"
      sx={{
        p: {
          xs: 2,
          sm: 2.5,
        },

        borderColor: "error.main",
        borderRadius: 2,
      }}
    >
      <Stack spacing={2}>
        <Box>
          <Typography
            variant="h6"
            component="h2"
            sx={{
              color: "error.main",
            }}
          >
            Validation Summary
          </Typography>

          {errorCount > 0 && (
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                mt: 0.5,
              }}
            >
              {errorCount}{" "}
              {errorCount === 1 ? "field requires" : "fields require"} your
              attention.
            </Typography>
          )}
        </Box>

        {formError !== null && <Alert severity="error">{formError}</Alert>}

        {errorCount > 0 && (
          <>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
              }}
            >
              Select an item below to navigate to the corresponding field.
            </Typography>

            <Divider />

            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
              }}
            >
              {invalidFields.map(({ path, label }) => (
                <Box component="li" key={path}>
                  <Button
                    type="button"
                    color="error"
                    variant="text"
                    size="small"
                    onClick={() => onFieldClick(path)}
                    sx={{
                      p: 0,
                      minWidth: 0,
                      justifyContent: "flex-start",
                      textAlign: "left",
                      fontWeight: 600,
                      whiteSpace: "normal",
                    }}
                  >
                    {label}
                  </Button>

                  <Typography
                    variant="caption"
                    component="div"
                    sx={{
                      color: "text.secondary",
                      mt: 0.25,
                    }}
                  >
                    {errors[path]}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}
      </Stack>
    </Paper>
  );
}
