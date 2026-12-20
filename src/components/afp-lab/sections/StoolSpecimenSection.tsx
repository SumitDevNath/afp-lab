import { Alert, Box, Paper, Stack } from "@mui/material";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import SectionCard from "../components/SectionCard";
import SpecimenHeader from "../components/SpecimenHeader";
import ReadOnlyField from "../components/ReadOnlyField";
import DateField from "../fields/DateField";
import { useAFPLabForm } from "../hooks/useAFPLabForm";
import {
  AFP_LAB_SECTION_TITLES,
  SPECIMENS,
  SPECIMEN_FIELD_LABELS,
} from "../constants/afpLabConstants";
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
import {
  AFP_LAB_REFERENCE_COLORS as C,
  AFP_LAB_SPECIMEN_CARD_SX,
  AFP_LAB_TWO_COLUMN_GRID_SX,
} from "../constants/afpLabStyles";
import type {
  SpecimenKey,
  SpecimenFieldPath,
  InheritedSpecimenFieldPath,
} from "../types/afpLab.types";

const INHERITED_DATE_FIELDS = [
  { key: "dateCollected", label: "Date collected" },
  { key: "dateSentToNPML", label: "Date Sent to NPML" },
] as const;

interface Props {
  /** In the combined demo, receipt is entered once in the Lab card. */
  labDemo?: boolean;
}

export default function StoolSpecimenSection({ labDemo = false }: Props) {
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,
    updateSpecimenField,
    canEditInherited,
    updateInheritedSpecimenField,
  } = useAFPLabForm();
  const available = SPECIMENS.filter(
    ({ key }) => inheritedData.specimens[key].available,
  );
  const first = available[0]?.key;
  // A saved report may still have independent IDs. Never merge them implicitly.
  const shared =
    labDemo &&
    first &&
    available.every(
      ({ key }) =>
        inheritedData.specimens[key].specimenId?.trim() ===
        inheritedData.specimens[first].specimenId?.trim(),
    );
  const hasUnavailableSpecimen = SPECIMENS.some(
    ({ key }) => !inheritedData.specimens[key].available,
  );

  function renderStep(key: SpecimenKey, specimenLabel: string, index: number) {
    const inheritedSpecimen = inheritedData.specimens[key];
    const isLast = index === (labDemo ? 1 : 2);
    const path: SpecimenFieldPath = `specimens.${key}.dateReceived`;
    const required = isAFPLabFieldRequired(
      path,
      inheritedData,
      fieldRequirements,
    );

    return (
      <Box
        key={index}
        sx={{
          display: "grid",
          gridTemplateColumns: "26px minmax(0,1fr)",
          gap: "11px",
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            pt: "22px",
          }}
        >
          {!isLast && (
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                top: "45px",
                bottom: "-13px",
                width: "1px",
                bgcolor: C.border,
              }}
            />
          )}
          <Box
            aria-hidden="true"
            sx={{
              position: "relative",
              zIndex: 1,
              width: 24,
              height: 24,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              bgcolor: C.badgeBackground,
              color: C.blue,
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            {index + 1}
          </Box>
        </Box>
        <Box sx={{ minWidth: 0, pb: isLast ? 0 : "15px" }}>
          {index < 2 ? (
            <ReadOnlyField
              id={`inherited.specimens.${key}.${INHERITED_DATE_FIELDS[index]!.key}`}
              label={INHERITED_DATE_FIELDS[index]!.label}
              type="date"
              value={inheritedSpecimen[INHERITED_DATE_FIELDS[index]!.key]}
              required={isAFPLabFieldRequired(
                `inherited.specimens.${key}.${INHERITED_DATE_FIELDS[index]!.key}` as InheritedSpecimenFieldPath,
                inheritedData,
                fieldRequirements,
              )}
              error={
                errors[
                  `inherited.specimens.${key}.${INHERITED_DATE_FIELDS[index]!.key}`
                ]
              }
              onChange={
                canEditInherited && inheritedSpecimen.available
                  ? (value) =>
                      updateInheritedSpecimenField(
                        key,
                        INHERITED_DATE_FIELDS[index]!.key,
                        value,
                      )
                  : undefined
              }
            />
          ) : (
            <DateField
              id={path}
              label={SPECIMEN_FIELD_LABELS.dateReceived}
              ariaLabel={`${SPECIMEN_FIELD_LABELS.dateReceived} — ${specimenLabel}`}
              value={
                inheritedSpecimen.available
                  ? formData.specimens[key].dateReceived
                  : ""
              }
              onChange={(value) =>
                updateSpecimenField(key, "dateReceived", value)
              }
              required={required}
              disabled={!inheritedSpecimen.available}
              readOnly={readOnly}
              noFuture
              error={inheritedSpecimen.available ? errors[path] : undefined}
            />
          )}
        </Box>
      </Box>
    );
  }

  return (
    <SectionCard
      icon={<Inventory2OutlinedIcon />}
      title={AFP_LAB_SECTION_TITLES.stoolSpecimen}
    >
      {shared && first && (
        <Box
          sx={{ mb: 2, maxWidth: "440px" }}
          id={
            available.length === 2
              ? "inherited.specimens.specimen2.specimenId"
              : undefined
          }
        >
          <ReadOnlyField
            id={`inherited.specimens.${first}.specimenId`}
            label="Specimen ID"
            value={inheritedData.specimens[first].specimenId}
            required={available.some(({ key }) =>
              isAFPLabFieldRequired(
                `inherited.specimens.${key}.specimenId`,
                inheritedData,
                fieldRequirements,
              ),
            )}
            error={
              errors[`inherited.specimens.${first}.specimenId`] ??
              errors["inherited.specimens.specimen2.specimenId"]
            }
            onChange={
              canEditInherited
                ? (value) => {
                    for (const { key } of available) {
                      updateInheritedSpecimenField(key, "specimenId", value);
                    }
                  }
                : undefined
            }
          />
        </Box>
      )}
      <Box sx={AFP_LAB_TWO_COLUMN_GRID_SX}>
        {SPECIMENS.map(({ key, label, number }) => (
          <Paper
            key={key}
            variant="outlined"
            aria-label={`${label} collection card`}
            sx={AFP_LAB_SPECIMEN_CARD_SX}
          >
            <SpecimenHeader
              label={label}
              specimenNumber={number}
              showSpecimenId={!shared}
              specimen={inheritedData.specimens[key]}
              specimenIdFieldId={`inherited.specimens.${key}.specimenId`}
              onSpecimenIdChange={
                canEditInherited
                  ? (value) =>
                      updateInheritedSpecimenField(key, "specimenId", value)
                  : undefined
              }
            />
            <Stack spacing={0} sx={{ minWidth: 0 }}>
              {(labDemo ? [0, 1] : [0, 1, 2]).map((index) =>
                renderStep(key, label, index),
              )}
            </Stack>
          </Paper>
        ))}
      </Box>
      {hasUnavailableSpecimen && (
        <Alert severity="info" sx={{ mt: 2 }}>
          One or more specimen records are unavailable. Laboratory receiving
          inputs for unavailable specimens are disabled.
        </Alert>
      )}
    </SectionCard>
  );
}
