import { Alert, Box, Paper, Stack, Typography } from "@mui/material";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import SectionCard from "../components/SectionCard";
import SpecimenHeader from "../components/SpecimenHeader";
import YesNoField from "../fields/YesNoField";
import TextInputField from "../fields/TextInputField";
import { useAFPLabForm } from "../hooks/useAFPLabForm";
import { AFP_LAB_SECTION_TITLES, SPECIMENS, SPECIMEN_CONDITION_FIELDS } from "../constants/afpLabConstants";
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
import { AFP_LAB_REFERENCE_COLORS as C, AFP_LAB_SPECIMEN_CARD_SX, AFP_LAB_TWO_COLUMN_GRID_SX } from "../constants/afpLabStyles";
import type { SpecimenKey, SpecimenConditionField, SpecimenFieldPath } from "../types/afpLab.types";

export default function SpecimenConditionSection() {
  const { inheritedData, formData, errors, fieldRequirements, readOnly, updateSpecimenField } = useAFPLabForm();
  const hasUnavailableSpecimen = SPECIMENS.some(({ key }) => !inheritedData.specimens[key].available);

  function renderConditionField(key: SpecimenKey, specimenLabel: string, field: SpecimenConditionField, label: string) {
    const path: SpecimenFieldPath = `specimens.${key}.${field}`;
    const available = inheritedData.specimens[key].available;
    const required = isAFPLabFieldRequired(path, inheritedData, fieldRequirements);

    return (
      <Box
        key={field}
        sx={{
          display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 1.5,
          alignItems: "center", minHeight: "42px", minWidth: 0,
          "& .MuiFormControl-root": { alignItems: "flex-end" },
        }}
      >
        <Typography component="label" htmlFor={path} sx={{ color: C.body, fontSize: "13px", fontWeight: 500, minWidth: 0 }}>
          {label}
          {required && <Box component="span" aria-hidden="true" sx={{ ml: "3px", color: "error.main" }}>*</Box>}
        </Typography>
        <YesNoField
          id={path}
          label={`${label} — ${specimenLabel}${required ? " (required)" : ""}`}
          value={available ? formData.specimens[key][field] : null}
          onChange={(value) => updateSpecimenField(key, field, value)}
          required={required}
          disabled={!available}
          readOnly={readOnly}
          error={available ? errors[path] : undefined}
          hideLabel
        />
      </Box>
    );
  }

  function renderResultField(key: SpecimenKey) {
    const path: SpecimenFieldPath = `specimens.${key}.result`;
    const available = inheritedData.specimens[key].available;
    return (
      <TextInputField
        id={path}
        label="Result"
        value={available ? formData.specimens[key].result : ""}
        onChange={(value) => updateSpecimenField(key, "result", value)}
        required={isAFPLabFieldRequired(path, inheritedData, fieldRequirements)}
        disabled={!available}
        readOnly={readOnly}
        error={available ? errors[path] : undefined}
        multiline
        minRows={2}
      />
    );
  }

  return (
    <SectionCard icon={<ScienceOutlinedIcon />} title={AFP_LAB_SECTION_TITLES.specimenCondition} subtitle="For laboratory use only">
      <Box sx={AFP_LAB_TWO_COLUMN_GRID_SX}>
        {SPECIMENS.map(({ key, label, number }) => (
          <Paper key={key} variant="outlined" aria-label={`${label} condition card`} sx={AFP_LAB_SPECIMEN_CARD_SX}>
            <SpecimenHeader label={label} specimenNumber={number} specimen={inheritedData.specimens[key]} showSpecimenId={false} />
            <Stack spacing="6px" sx={{ mt: "4px", minWidth: 0 }}>
              {SPECIMEN_CONDITION_FIELDS.map(({ key: field, label: fieldLabel }) =>
                renderConditionField(key, label, field, fieldLabel))}
              <Box sx={{ pt: "10px" }}>{renderResultField(key)}</Box>
            </Stack>
          </Paper>
        ))}
      </Box>
      {hasUnavailableSpecimen && (
        <Alert severity="info" sx={{ mt: 2 }}>
          One or more specimen records are unavailable. Laboratory condition and result inputs for unavailable specimens are disabled.
        </Alert>
      )}
    </SectionCard>
  );
}
