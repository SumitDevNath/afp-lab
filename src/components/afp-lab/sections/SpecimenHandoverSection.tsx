import { Alert, Box, Chip, Divider, Stack, Typography } from "@mui/material";

import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import SectionCard from "../components/SectionCard";
import ReadOnlyField from "../components/ReadOnlyField";

import DateField from "../fields/DateField";
import TextInputField from "../fields/TextInputField";

import { useAFPLabForm } from "../hooks/useAFPLabForm";

import {
  AFP_LAB_SECTION_TITLES,
  RECEIVING_PERSONNEL_FIELD_LABELS,
  PROVISIONAL_SIGNATURE_HELPER_TEXT,
  SPECIMENS,
} from "../constants/afpLabConstants";

import { isAFPLabFieldConfiguredRequired } from "../constants/fieldRequirements";

import type {
  ReceivingPersonnelField,
  ReceivingPersonnelFieldPath,
} from "../types/afpLab.types";

const RECEIVING_TEXT_FIELDS = [
  "name",
  "designation",
  "signature",
] as const satisfies readonly ReceivingPersonnelField[];

export default function SpecimenHandoverSection() {
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,
    updateReceivingPersonnelField,
  } = useAFPLabForm();

  const deliveredBy = inheritedData.deliveredBy;
  const receivedBy = formData.receivedBy;

  const isApplicable = SPECIMENS.some(
    ({ key }) => inheritedData.specimens[key].available,
  );

  function isRequired(field: ReceivingPersonnelField): boolean {
    const fieldPath: ReceivingPersonnelFieldPath = `receivedBy.${field}`;

    return (
      isApplicable &&
      isAFPLabFieldConfiguredRequired(fieldPath, fieldRequirements)
    );
  }

  function getFieldError(field: ReceivingPersonnelField): string | undefined {
    const fieldPath: ReceivingPersonnelFieldPath = `receivedBy.${field}`;

    return isApplicable ? errors[fieldPath] : undefined;
  }

  const deliveringPersonnelFields = [
    {
      label: "Name",
      value: deliveredBy?.name,
    },
    {
      label: "Designation",
      value: deliveredBy?.designation,
    },
    {
      label: "Signature",
      value: deliveredBy?.signatureReference,
    },
    {
      label: "Date",
      value: deliveredBy?.date,
    },
  ];

  function renderDeliveringPersonnel() {
    return (
      <Box
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 1.5,
          bgcolor: "background.default",
          p: {
            xs: 1.5,
            sm: 2,
          },
          minWidth: 0,
          height: "100%",
          boxSizing: "border-box",
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <Typography variant="subtitle1" component="h3">
              Person Delivering Specimen
            </Typography>

            <Chip
              icon={<LockOutlinedIcon />}
              label="Read-only"
              size="small"
              variant="outlined"
            />
          </Stack>

          <Divider />

          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
            }}
          >
            Information inherited from Specimen Management.
          </Typography>

          {deliveringPersonnelFields.map(({ label, value }) => (
            <ReadOnlyField key={label} label={label} value={value} />
          ))}
        </Stack>
      </Box>
    );
  }

  function renderReceivingPersonnel() {
    return (
      <Box
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 1.5,
          p: {
            xs: 1.5,
            sm: 2,
          },
          minWidth: 0,
          height: "100%",
          boxSizing: "border-box",
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <Typography variant="subtitle1" component="h3">
              Person Receiving Specimen
            </Typography>

            {readOnly && (
              <Chip
                icon={<LockOutlinedIcon />}
                label="Read-only"
                size="small"
                variant="outlined"
              />
            )}
          </Stack>

          <Divider />

          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
            }}
          >
            Information to be completed by laboratory personnel.
          </Typography>

          {RECEIVING_TEXT_FIELDS.map((field) => {
            const fieldPath: ReceivingPersonnelFieldPath = `receivedBy.${field}`;

            return (
              <TextInputField
                key={field}
                id={fieldPath}
                label={RECEIVING_PERSONNEL_FIELD_LABELS[field]}
                value={isApplicable ? receivedBy[field] : ""}
                onChange={(value) => {
                  if (isApplicable && !readOnly) {
                    updateReceivingPersonnelField(field, value);
                  }
                }}
                required={isRequired(field)}
                disabled={!isApplicable}
                readOnly={readOnly}
                error={getFieldError(field)}
                helperText={
                  field === "signature"
                    ? PROVISIONAL_SIGNATURE_HELPER_TEXT
                    : undefined
                }
              />
            );
          })}

          <DateField
            id="receivedBy.date"
            label={RECEIVING_PERSONNEL_FIELD_LABELS.date}
            value={isApplicable ? receivedBy.date : ""}
            onChange={(value) => {
              if (isApplicable && !readOnly) {
                updateReceivingPersonnelField("date", value);
              }
            }}
            required={isRequired("date")}
            disabled={!isApplicable}
            readOnly={readOnly}
            disableFuture
            error={getFieldError("date")}
          />
        </Stack>
      </Box>
    );
  }

  return (
    <SectionCard
      title={AFP_LAB_SECTION_TITLES.specimenHandover}
      subtitle="Specimen delivery and laboratory receiving personnel"
      icon={<BadgeOutlinedIcon />}
    >
      <Stack spacing={2}>
        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "repeat(2, minmax(0, 1fr))",
            },

            gap: 2,
            alignItems: "stretch",
          }}
        >
          {renderDeliveringPersonnel()}

          {renderReceivingPersonnel()}
        </Box>

        {!isApplicable && (
          <Alert severity="info">
            No specimen records are available. Specimen receiving personnel
            inputs are currently disabled.
          </Alert>
        )}
      </Stack>
    </SectionCard>
  );
}
