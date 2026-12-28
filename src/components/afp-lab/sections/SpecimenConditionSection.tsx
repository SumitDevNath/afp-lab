import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  Paper,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import Filter1OutlinedIcon from "@mui/icons-material/Filter1Outlined";
import Filter2OutlinedIcon from "@mui/icons-material/Filter2Outlined";
import { AFP_LAB_REFERENCE_COLORS as C } from "../constants/afpLabStyles";
import SectionCard from "../components/SectionCard";
import DateField from "../fields/DateField";
import {
  AFP_LAB_SECTION_TITLES,
  SPECIMENS,
  YES_NO_OPTIONS,
} from "../constants/afpLabConstants";
import { useAFPLabForm } from "../hooks/useAFPLabForm";
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
import { validateAFPLabForm } from "../utils/validation";
import { shouldAutoAcceptSpecimen } from "../utils/specimenDisposition";
import type {
  AFPLabInheritedData,
  AFPLabSpecimen,
  SpecimenConditionField,
  SpecimenKey,
} from "../types/afpLab.types";

const checks = [
  ["cold", "Specimen Cold?"],
  ["sufficientQuantity", "Sufficient Quantity?"],
  ["leakage", "Leakage?"],
  ["moist", "Moist?"],
] as const satisfies ReadonlyArray<readonly [SpecimenConditionField, string]>;

type Disposition = "Accept Specimen" | "Reject Specimen";
interface Review {
  disposition?: Disposition;
  notes?: string;
  confirmed?: {
    record: AFPLabSpecimen;
    source: AFPLabInheritedData["specimens"][SpecimenKey];
  };
}
type Reviews = Partial<Record<SpecimenKey, Review>>;

function hasConflictingSpecimenIds(data: AFPLabInheritedData) {
  const { specimen1: a, specimen2: b } = data.specimens;
  return (
    a.available && b.available && a.specimenId.trim() !== b.specimenId.trim()
  );
}

const heading = {
  fontWeight: 600,
  fontSize: "1.15em",
  mb: "0.85em",
  lineHeight: 1.4,
};
const outline = "1px solid #c6c7c9";
const focus = {
  "&.Mui-focusVisible": { outline: "2px solid #1565c0", outlineOffset: 1 },
};

function SummaryField({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <Box sx={{ position: "relative" }}>
      <Box component="span">{label}</Box>
      <Box
        sx={{
          minHeight: "var(--row-height)",
          border: outline,
          borderRadius: "0.65em",
          display: "flex",
          alignItems: "center",
          px: "0.8em",
          fontSize: "var(--value-size)",
          overflowWrap: "anywhere",
        }}
      >
        {value || "—"}
      </Box>
    </Box>
  );
}

interface Props {
  /** Host-provided collection team. Never inferred from the delivering person's name. */
  collectedBy?: string;
}

export default function LabSpecimenConditionSection({
  collectedBy = "",
}: Props) {
  const {
    inheritedData,
    formData,
    errors,
    readOnly,
    fieldRequirements,
    updateSpecimenField,
  } = useAFPLabForm();
  // Receipt decisions are local to this view. The report API has no receipt fields.
  const [reviews, setReviews] = useState<Reviews>({});
  const available = SPECIMENS.filter(
    ({ key }) => inheritedData.specimens[key].available,
  );
  const validation = available.some(
    ({ key }) =>
      reviews[key]?.disposition ||
      shouldAutoAcceptSpecimen(formData.specimens[key]),
  )
    ? validateAFPLabForm({ inheritedData, formData, fieldRequirements })
    : null;
  function isConfirmed(key: SpecimenKey) {
    const confirmed = reviews[key]?.confirmed;
    return (
      confirmed?.record === formData.specimens[key] &&
      confirmed.source === inheritedData.specimens[key]
    );
  }

  function renderAssessment(key: SpecimenKey, label: string) {
    const SpecimenIcon =
      key === "specimen1" ? Filter1OutlinedIcon : Filter2OutlinedIcon;
    const source = inheritedData.specimens[key];
    const record = formData.specimens[key];
    const idPath = `inherited.specimens.${key}.specimenId` as const;
    const invalidId =
      errors[idPath] ||
      (isAFPLabFieldRequired(idPath, inheritedData, fieldRequirements) &&
        !source.specimenId?.trim());
    const review = reviews[key];
    const notes = review?.notes ?? "";
    const disposition =
      review?.disposition ??
      (shouldAutoAcceptSpecimen(record) ? "Accept Specimen" : undefined);
    const confirmed = isConfirmed(key);
    const receiptPath = `specimens.${key}.dateReceived` as const;
    const answered = checks.every(
      ([field]) => record[field] === "yes" || record[field] === "no",
    );
    const invalid = [validation?.errors ?? {}, errors].some((group) =>
      Object.keys(group).some(
        (path) =>
          path.startsWith(`specimens.${key}.`) ||
          path.startsWith(`inherited.specimens.${key}.`),
      ),
    );
    const ready = answered && !invalid && !!disposition && !invalidId;
    const hint = confirmed
      ? "Reviewed locally. This decision has not been sent to the server."
      : !answered
        ? "Answer all Specimen Condition checks to confirm."
        : invalid || invalidId
          ? "Complete the specimen details and correct any errors."
          : !disposition
            ? "Select a final disposition to confirm."
            : "Receipt review is local only.";

    function changeReview(next: Review) {
      if (!readOnly) setReviews((previous) => ({ ...previous, [key]: next }));
    }

    function question([field, title]: (typeof checks)[number]) {
      const path = `specimens.${key}.${field}` as const;
      const required = isAFPLabFieldRequired(
        path,
        inheritedData,
        fieldRequirements,
      );
      return (
        <Box
          key={field}
          id={path}
          role="group"
          aria-label={title}
          aria-describedby={errors[path] ? path + "-error" : undefined}
          sx={{
            borderLeft: "1px solid #c4c8d1",
            pl: "1em",
            minWidth: 0,
            maxWidth: "100%",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "0.55em",
              flexWrap: "wrap",
              minHeight: "2.3em",
              "@container (max-width: 440px)": {
                rowGap: 0,
                "& > strong": { width: "100%" },
                "& .MuiFormControlLabel-root": { minHeight: "36px" },
              },
            }}
          >
            <Box component="strong" sx={{ fontWeight: 600 }}>
              {title}
            </Box>
            {YES_NO_OPTIONS.map((option) => (
              <FormControlLabel
                key={option.value}
                disabled={readOnly}
                label={option.label}
                sx={{
                  m: 0,
                  mr: "0.35em",
                  "& .MuiFormControlLabel-label": { fontSize: "inherit" },
                }}
                control={
                  <Checkbox
                    checked={record[field] === option.value}
                    onChange={(_, checked) =>
                      updateSpecimenField(
                        key,
                        field,
                        checked ? option.value : null,
                      )
                    }
                    slotProps={{
                      input: {
                        "aria-label": `${title} ${option.label}${required ? " (required)" : ""}`,
                      },
                    }}
                    sx={{
                      ...focus,
                      p: "0.14em",
                      mr: "0.2em",
                      color: "#404449",
                      fontSize: "inherit",
                      "& svg": { fontSize: "1.6em" },
                      "&.Mui-checked": { color: "#1565c0" },
                    }}
                  />
                }
              />
            ))}
          </Box>
          {errors[path] && (
            <FormHelperText error id={path + "-error"}>
              {errors[path]}
            </FormHelperText>
          )}
        </Box>
      );
    }

    return (
      <Paper
        component="article"
        key={key}
        aria-label={label}
        variant="outlined"
        sx={{
          minWidth: 0,
          fontSize: "clamp(14px, 1.35cqi, 20px)",
          lineHeight: 1.5,
          color: "#101c2b",
          bgcolor: "#fff",
          border: "1px solid #dce3ea",
          borderRadius: "1.3em",
          px: "1.32em",
          pb: "1.65em",
          boxShadow: "0 2px 6px #1f386409",
          "@container (max-width: 440px)": { px: "0.85em" },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.8em 1em",
            py: "1.35em",
            mb: "1.65em",
            borderBottom: outline,
          }}
        >
          <Box
            component="h3"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              m: 0,
              fontWeight: 600,
              fontSize: "1.5em",
              lineHeight: 1.25,
            }}
          >
            <SpecimenIcon
              sx={{ fontSize: 22, color: C.blue }}
              aria-hidden="true"
            />
            {label}
          </Box>
          <Box
            component="dl"
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: 1,
              m: 0,
              minWidth: 0,
            }}
          >
            <Box
              component="dt"
              sx={{ color: C.muted, fontWeight: 600, whiteSpace: "nowrap" }}
            >
              Specimen ID
            </Box>
            <Box
              component="dd"
              sx={{
                m: 0,
                minWidth: 0,
                fontFamily: "monospace",
                fontSize: "1.1em",
                overflowWrap: "anywhere",
              }}
            >
              {source.specimenId?.trim() || "—"}
            </Box>
          </Box>
          <Box
            role="status"
            sx={{
              ml: "auto",
              bgcolor: confirmed ? "#d6f5e2" : "#f9a208",
              fontWeight: 600,
              lineHeight: 1.4,
              borderRadius: "2em",
              px: "0.7em",
              py: "0.3em",
              fontSize: "clamp(12px, 1.35cqi, 20px)",
            }}
          >
            {confirmed ? "STATUS: REVIEWED LOCALLY" : "STATUS: PENDING REVIEW"}
          </Box>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1.28fr 1.1fr",
            alignItems: "start",
            gap: "1.7em clamp(10px, 1.6cqi, 24px)",
            "@container (max-width: 665px)": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            },
            "@container (max-width: 313px)": {
              gridTemplateColumns: "minmax(0, 1fr)",
            },
            "--row-height": "clamp(46px, 4.5cqi, 66px)",
            "--value-size": "clamp(15px, 1.68cqi, 25px)",
            "& > div": { minWidth: 0 },
            "& > div > label, & > div > span": {
              position: "absolute",
              zIndex: 1,
              top: "-0.75em",
              left: "0.75em",
              bgcolor: "white",
              px: "0.35em",
              fontSize: "1em",
              fontWeight: 400,
              lineHeight: 1.5,
              color: "#45484c",
              whiteSpace: "nowrap",
            },
            "&& .MuiOutlinedInput-root": {
              height: "var(--row-height)",
              fontSize: "var(--value-size)",
              borderRadius: "0.65em",
              bgcolor: "white",
              color: "#101c2b",
              pr: "0.4em",
            },
            "&& .MuiOutlinedInput-root input:not(textarea)": {
              fontSize: "inherit",
              pl: "0.8em",
              pr: 0,
              py: 0,
              lineHeight: 1.5,
              height: "1.5em",
            },
            "@container (max-width: 385px)": {
              "--value-size": "14px",
              "&& .MuiInputAdornment-root": { ml: 0 },
              "&& .MuiOutlinedInput-root input:not(textarea)": { pl: "0.55em" },
              "&& > div > label, && > div > span": {
                fontSize: "13px",
                left: "0.45em",
              },
            },
            "&& input::placeholder": { color: "#45484c" },
            "&& .MuiIconButton-root": {
              fontSize: "1em",
              mr: 0,
              color: "#101c2b",
              "& svg": { fontSize: "1.1em" },
            },
            "&& .MuiOutlinedInput-root:not(.Mui-error):not(.Mui-focused) fieldset":
              {
                borderColor: "#c6c7c9",
              },
          }}
        >
          <SummaryField label="Collection Date" value={source.dateCollected} />
          <SummaryField label="Sent to Lab" value={source.dateSentToNPML} />
          <DateField
            id={receiptPath}
            label="Received at Lab"
            ariaLabel={`Received at Lab — ${label}`}
            value={record.dateReceived}
            noFuture
            minDate={source.dateSentToNPML ?? source.dateCollected ?? undefined}
            readOnly={readOnly}
            error={errors[receiptPath]}
            required={isAFPLabFieldRequired(
              receiptPath,
              inheritedData,
              fieldRequirements,
            )}
            onChange={(value) =>
              updateSpecimenField(key, "dateReceived", value)
            }
          />
          <SummaryField label="Collected By" value={collectedBy} />
        </Box>
        <Box
          sx={{
            display: "grid",
            mt: "1.95em",
            gap: "2em",
            gridTemplateColumns: "minmax(0, 10fr) minmax(0, 7fr)",
            "@container (max-width: 820px)": {
              gridTemplateColumns: "minmax(0, 1fr)",
              gap: "1.25em",
            },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Box sx={heading}>
              Specimen Condition
              {checks.some(([field]) =>
                isAFPLabFieldRequired(
                  `specimens.${key}.${field}`,
                  inheritedData,
                  fieldRequirements,
                ),
              ) && " *"}
            </Box>
            <Box
              sx={{
                border: "1px solid #1067b0",
                borderRadius: "2em",
                bgcolor: "#f2f5fb",
                p: "0.65em 1em",
                display: "grid",
                gap: "0.65em",
                "@container (max-width: 440px)": { borderRadius: "1.1em" },
              }}
            >
              {question(checks[0])}
              <Box
                sx={{ display: "flex", flexWrap: "wrap", gap: "0.65em 1.3em" }}
              >
                {question(checks[1])}
                {question(checks[2])}
              </Box>
              {question(checks[3])}
            </Box>
            <TextField
              multiline
              fullWidth
              minRows={3}
              placeholder="Observations / Notes"
              slotProps={{
                input: { readOnly },
                htmlInput: { "aria-label": `Observations / Notes — ${label}` },
              }}
              value={notes}
              onChange={(event) =>
                changeReview({ ...review, notes: event.target.value })
              }
              sx={{
                mt: "1.35em",
                "& .MuiOutlinedInput-root": {
                  fontSize: "1.32em",
                  borderRadius: "0.62em",
                  alignItems: "flex-start",
                  p: "0.9em",
                  minHeight: "6.35em",
                  lineHeight: 1.45,
                },
                "& textarea::placeholder": { color: "#45484c", opacity: 1 },
              }}
            />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={heading}>Final Disposition</Box>
            <RadioGroup
              aria-label={`Final Disposition — ${label}`}
              value={disposition ?? ""}
              sx={{ gap: "1em" }}
            >
              {(["Accept Specimen", "Reject Specimen"] as const).map(
                (choice) => (
                  <FormControlLabel
                    key={choice}
                    value={choice}
                    label={choice}
                    disabled={readOnly}
                    control={
                      <Radio
                        sx={{
                          ...focus,
                          fontSize: "inherit",
                          p: "0.3em",
                          mr: "0.45em",
                          color: "#45484c",
                          "& svg": { fontSize: "2em" },
                        }}
                      />
                    }
                    onChange={() =>
                      changeReview({ ...review, disposition: choice, notes })
                    }
                    sx={{
                      m: 0,
                      px: "0.55em",
                      minHeight: "5.55em",
                      borderRadius: "1.3em",
                      border:
                        choice === disposition ? "1px solid #1565c0" : outline,
                      bgcolor: choice === disposition ? "#f2f5fb" : "#fff",
                      "& .MuiFormControlLabel-label": { fontSize: "1.32em" },
                    }}
                  />
                ),
              )}
            </RadioGroup>
            <Button
              type="button"
              fullWidth
              variant="contained"
              disabled={readOnly || !ready || confirmed}
              onClick={() =>
                changeReview({
                  ...review,
                  notes,
                  confirmed: { record, source },
                })
              }
              sx={{
                mt: "0.83em",
                minHeight: "2.6em",
                borderRadius: "0.7em",
                fontSize: "1.16em",
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {confirmed ? "Reviewed locally" : "Confirm Receipt"}
            </Button>
            {!readOnly && (
              <Box role="status" sx={{ mt: "0.65em" }}>
                {hint}
              </Box>
            )}
          </Box>
        </Box>
      </Paper>
    );
  }

  return (
    <SectionCard
      title={AFP_LAB_SECTION_TITLES.specimenCondition}
      icon={<ScienceOutlinedIcon />}
    >
      <Box
        sx={{
          containerType: "inline-size",
          minWidth: 0,
          display: "grid",
          gap: "16px",
        }}
      >
        {available.length === 0 && (
          <Alert severity="info">No specimen information available.</Alert>
        )}
        {hasConflictingSpecimenIds(inheritedData) && (
          <Alert severity="warning">
            The saved specimen IDs differ. Both original IDs have been
            preserved.
          </Alert>
        )}
        {available.map(({ key, label }) => renderAssessment(key, label))}
        {available.some(
          ({ key }) => reviews[key]?.notes || reviews[key]?.disposition,
        ) && (
          <Alert severity="info">
            Notes and disposition are for local review only. They are not saved
            with the report.
          </Alert>
        )}
      </Box>
    </SectionCard>
  );
}
