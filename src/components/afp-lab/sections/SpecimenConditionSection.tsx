import { Alert, Box, Paper, Typography } from "@mui/material";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import SectionCard from "../components/SectionCard";
import SpecimenHeader from "../components/SpecimenHeader";
import YesNoField from "../fields/YesNoField";
import TextInputField from "../fields/TextInputField";
import { useAFPLabForm } from "../hooks/useAFPLabForm";
import {
  AFP_LAB_SECTION_TITLES,
  SPECIMENS,
  SPECIMEN_CONDITION_FIELDS,
} from "../constants/afpLabConstants";
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
import {
  AFP_LAB_SPECIMEN_CARD_SX,
  AFP_LAB_TWO_COLUMN_GRID_SX,
} from "../constants/afpLabStyles";
import type {
  SpecimenKey,
  SpecimenConditionField,
  SpecimenFieldPath,
} from "../types/afpLab.types";

const ASSESSMENT_TILE_SX = {
  minWidth: 0,
  minHeight: "104px",
  p: { xs: "12px", sm: "14px" },
  bgcolor: "#FFFFFF",
  border: "1px solid #CFE0F3",
  borderRadius: "12px",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  justifyContent: "flex-start",
} as const;

export default function SpecimenConditionSection() {
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,
    updateSpecimenField,
  } = useAFPLabForm();
  const hasUnavailableSpecimen = SPECIMENS.some(
    ({ key }) => !inheritedData.specimens[key].available,
  );

  function renderConditionField(
    key: SpecimenKey,
    specimenLabel: string,
    field: SpecimenConditionField,
    label: string,
  ) {
    const path: SpecimenFieldPath = `specimens.${key}.${field}`;
    const available = inheritedData.specimens[key].available;
    const required = isAFPLabFieldRequired(
      path,
      inheritedData,
      fieldRequirements,
    );

    return (
      <Box key={field} sx={ASSESSMENT_TILE_SX}>
        <Typography
          component="label"
          htmlFor={path}
          sx={{
            color: "#182234",
            fontSize: { xs: "13px", sm: "14px" },
            fontWeight: 700,
            lineHeight: 1.45,
            mb: 1.5,
          }}
        >
          {label}
          {required && (
            <Box
              component="span"
              aria-hidden="true"
              sx={{ ml: "3px", color: "error.main" }}
            >
              *
            </Box>
          )}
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
      <Box
        sx={{
          ...ASSESSMENT_TILE_SX,
          minHeight: "140px",
          "& label": {
            color: "#182234",
            fontSize: "14px",
            fontWeight: 700,
            mb: "10px",
          },
        }}
      >
        <TextInputField
          id={path}
          label="Result"
          value={available ? formData.specimens[key].result : ""}
          onChange={(value) => updateSpecimenField(key, "result", value)}
          required={isAFPLabFieldRequired(
            path,
            inheritedData,
            fieldRequirements,
          )}
          disabled={!available}
          readOnly={readOnly}
          error={available ? errors[path] : undefined}
          multiline
          minRows={3}
        />
      </Box>
    );
  }

  return (
    <SectionCard
      icon={<ScienceOutlinedIcon />}
      title={AFP_LAB_SECTION_TITLES.specimenCondition}
      subtitle="For laboratory use only"
    >
      <Box sx={AFP_LAB_TWO_COLUMN_GRID_SX}>
        {SPECIMENS.map(({ key, label, number }) => (
          <Paper
            key={key}
            variant="outlined"
            aria-label={`${label} condition card`}
            sx={AFP_LAB_SPECIMEN_CARD_SX}
          >
            <SpecimenHeader
              label={label}
              specimenNumber={number}
              specimen={inheritedData.specimens[key]}
              showSpecimenId={false}
            />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
                gap: "10px",
                minWidth: 0,
              }}
            >
              {SPECIMEN_CONDITION_FIELDS.map(
                ({ key: field, label: fieldLabel }) =>
                  renderConditionField(key, label, field, fieldLabel),
              )}
              <Box sx={{ gridColumn: "1 / -1", minWidth: 0, mt: "4px" }}>
                {renderResultField(key)}
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>
      {hasUnavailableSpecimen && (
        <Alert severity="info" sx={{ mt: 2 }}>
          One or more specimen records are unavailable. Laboratory condition and
          result inputs for unavailable specimens are disabled.
        </Alert>
      )}
    </SectionCard>
  );
}
