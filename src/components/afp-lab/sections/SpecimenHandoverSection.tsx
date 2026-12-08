import { Alert, Box, Chip, Paper, Stack, Typography } from "@mui/material";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import RealEstateAgent from "@mui/icons-material/RealEstateAgent";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import SectionCard from "../components/SectionCard";
import ReadOnlyField from "../components/ReadOnlyField";
import DateField from "../fields/DateField";
import TextInputField from "../fields/TextInputField";
import { useAFPLabForm } from "../hooks/useAFPLabForm";
import {
  AFP_LAB_SECTION_TITLES,
  RECEIVING_PERSONNEL_FIELD_LABELS,
  SPECIMENS,
} from "../constants/afpLabConstants";
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
import {
  AFP_LAB_REFERENCE_COLORS as C,
  AFP_LAB_SPECIMEN_CARD_SX,
  AFP_LAB_TWO_COLUMN_GRID_SX,
} from "../constants/afpLabStyles";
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
    canEditInherited,
    updateInheritedDeliveringField,
  } = useAFPLabForm();
  const deliveredBy = inheritedData.deliveredBy;
  const receivedBy = formData.receivedBy;
  const isApplicable = SPECIMENS.some(
    ({ key }) => inheritedData.specimens[key].available,
  );

  function isRequired(field: ReceivingPersonnelField): boolean {
    const fieldPath: ReceivingPersonnelFieldPath = `receivedBy.${field}`;
    return isAFPLabFieldRequired(fieldPath, inheritedData, fieldRequirements);
  }
  function getFieldError(field: ReceivingPersonnelField): string | undefined {
    const fieldPath: ReceivingPersonnelFieldPath = `receivedBy.${field}`;
    return isApplicable ? errors[fieldPath] : undefined;
  }

  const deliveringPersonnelFields = [
    {
      key: "name",
      label: "Person Delivering Specimen",
      value: deliveredBy?.name,
      type: "text",
    },
    {
      key: "designation",
      label: "Designation",
      value: deliveredBy?.designation,
      type: "text",
    },
    {
      key: "signatureReference",
      label: "Signature",
      value: deliveredBy?.signatureReference,
      type: "text",
    },
    { key: "date", label: "Date", value: deliveredBy?.date, type: "date" },
  ] as const;

  function cardHeader(title: string, locked: boolean) {
    return (
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          pb: 1.25,
          mb: 1.6,
          borderBottom: `1px solid ${C.divider}`,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <PeopleAltOutlinedIcon
            aria-hidden="true"
            sx={{ fontSize: 21, color: C.blue }}
          />
          <Typography
            component="h3"
            sx={{ color: C.heading, fontSize: "14px", fontWeight: 700 }}
          >
            {title}
          </Typography>
        </Stack>
        {locked && (
          <Chip
            icon={<LockOutlinedIcon />}
            label="Read-only"
            size="small"
            variant="outlined"
          />
        )}
      </Stack>
    );
  }

  return (
    <SectionCard
      icon={<RealEstateAgent />}
      title={AFP_LAB_SECTION_TITLES.specimenHandover}
      subtitle="Delivering and receiving personnel"
    >
      <Box sx={AFP_LAB_TWO_COLUMN_GRID_SX}>
        <Paper
          variant="outlined"
          aria-label="Delivering personnel card"
          sx={AFP_LAB_SPECIMEN_CARD_SX}
        >
          {cardHeader(
            "Delivering Personnel",
            !canEditInherited || !isApplicable,
          )}
          <Stack spacing={1.6}>
            {deliveringPersonnelFields.map(({ key, label, value, type }) => (
              <ReadOnlyField
                key={key}
                id={`inherited.deliveredBy.${key}`}
                label={label}
                value={value}
                type={type}
                inlineLabel
                required={isAFPLabFieldRequired(
                  `inherited.deliveredBy.${key}`,
                  inheritedData,
                  fieldRequirements,
                )}
                error={errors[`inherited.deliveredBy.${key}`]}
                onChange={
                  canEditInherited && isApplicable
                    ? (next) => updateInheritedDeliveringField(key, next)
                    : undefined
                }
              />
            ))}
          </Stack>
        </Paper>
        <Paper
          variant="outlined"
          aria-label="Receiving personnel card"
          sx={AFP_LAB_SPECIMEN_CARD_SX}
        >
          {cardHeader("Receiving Personnel", readOnly)}
          <Stack spacing={1.6}>
            {RECEIVING_TEXT_FIELDS.map((field) => {
              const path: ReceivingPersonnelFieldPath = `receivedBy.${field}`;
              return (
                <TextInputField
                  key={field}
                  id={path}
                  label={
                    field === "name"
                      ? "Person Receiving Specimen"
                      : RECEIVING_PERSONNEL_FIELD_LABELS[field]
                  }
                  value={isApplicable ? receivedBy[field] : ""}
                  onChange={(value) => {
                    if (isApplicable && !readOnly)
                      updateReceivingPersonnelField(field, value);
                  }}
                  required={isRequired(field)}
                  disabled={!isApplicable}
                  readOnly={readOnly}
                  error={getFieldError(field)}
                  inlineLabel
                />
              );
            })}
            <DateField
              id="receivedBy.date"
              label={RECEIVING_PERSONNEL_FIELD_LABELS.date}
              value={isApplicable ? receivedBy.date : ""}
              onChange={(value) => {
                if (isApplicable && !readOnly)
                  updateReceivingPersonnelField("date", value);
              }}
              required={isRequired("date")}
              disabled={!isApplicable}
              readOnly={readOnly}
              noFuture
              error={getFieldError("date")}
              inlineLabel
            />
          </Stack>
        </Paper>
      </Box>
      {!isApplicable && (
        <Alert severity="info" sx={{ mt: 2 }}>
          No specimen records are available. Specimen receiving personnel inputs
          are currently disabled.
        </Alert>
      )}
    </SectionCard>
  );
}
