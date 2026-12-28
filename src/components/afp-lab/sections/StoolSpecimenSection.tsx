import { useId } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import Filter1OutlinedIcon from "@mui/icons-material/Filter1Outlined";
import Filter2OutlinedIcon from "@mui/icons-material/Filter2Outlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DateField from "../fields/DateField";
import { useAFPLabForm } from "../hooks/useAFPLabForm";
import {
  AFP_LAB_SECTION_TITLES,
  SPECIMENS,
} from "../constants/afpLabConstants";
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
import { isDateBefore, isFutureDate, isValidDate } from "../utils/dateUtils";
import type { SpecimenKey } from "../types/afpLab.types";

const NAVY = "#0B1C30";
const BLUE = "#0058BD";
const BORDER = "#C5C6CF";
const inputSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    height: "55px",
    borderRadius: "8px",
    bgcolor: "#fff",
    fontSize: "16px",
  },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: BORDER },
} as const;
const dateSx = {
  minWidth: 0,
  position: "relative",
  "& > div > label": {
    position: "absolute",
    zIndex: 1,
    top: "-8px",
    left: "12px",
    px: "4px",
    mb: 0,
    bgcolor: "white",
    color: "#45464E",
    fontWeight: 400,
    fontSize: "12px",
  },
  "&& .MuiOutlinedInput-root": {
    height: "55px",
    borderRadius: "8px",
    bgcolor: "white",
  },
  "&& .MuiOutlinedInput-input:not(textarea)": {
    fontSize: "16px",
    px: "14px",
    py: "14px",
  },
  "&& .MuiOutlinedInput-notchedOutline": { borderColor: BORDER },
  "&& .MuiIconButton-root svg": { fontSize: "21px", color: NAVY },
} as const;

export interface StoolSpecimenSectionProps {
  /** When the lab condition panel is present it owns dateReceived. */
  labDemo?: boolean;
}

export default function StoolSpecimenSection({
  labDemo = false,
}: StoolSpecimenSectionProps) {
  const titleId = useId();
  const {
    inheritedData,
    formData,
    errors,
    fieldRequirements,
    readOnly,
    canEditInherited,
    updateInheritedSpecimenField,
    updateSpecimenAvailability,
    updateSpecimenField,
  } = useAFPLabForm();
  const available = SPECIMENS.filter(
    ({ key }) => inheritedData.specimens[key].available,
  );
  const first = available[0]?.key;
  const shared =
    first !== undefined &&
    available.every(
      ({ key }) =>
        inheritedData.specimens[key].specimenId?.trim() ===
        inheritedData.specimens[first].specimenId?.trim(),
    );
  const idRequired = available.some(({ key }) =>
    isAFPLabFieldRequired(
      `inherited.specimens.${key}.specimenId`,
      inheritedData,
      fieldRequirements,
    ),
  );
  const idError = available
    .map(({ key }) => errors[`inherited.specimens.${key}.specimenId`])
    .find(Boolean);

  function statusFor(key: SpecimenKey) {
    const { dateCollected, dateSentToNPML } = inheritedData.specimens[key];
    const collected = Boolean(
      dateCollected &&
      isValidDate(dateCollected) &&
      !isFutureDate(dateCollected),
    );
    const sent = Boolean(
      collected &&
      dateSentToNPML &&
      isValidDate(dateSentToNPML) &&
      !isFutureDate(dateSentToNPML) &&
      !isDateBefore(dateSentToNPML, dateCollected!),
    );
    if (sent) return { label: "Sent to Lab", color: "#10B981" };
    if (collected) return { label: "Collected", color: BLUE };
    return { label: "Pending Collection", color: "#96710C" };
  }

  function dateInput(
    key: SpecimenKey,
    field: "dateCollected" | "dateSentToNPML",
    label: string,
  ) {
    const path = `inherited.specimens.${key}.${field}` as const;
    const collected = inheritedData.specimens[key].dateCollected;
    return (
      <Box key={path} sx={dateSx}>
        <DateField
          id={path}
          label={label}
          ariaLabel={`${label} — ${key === "specimen1" ? "Specimen #1" : "Specimen #2"}`}
          value={inheritedData.specimens[key][field] ?? ""}
          noFuture
          readOnly={!canEditInherited}
          minDate={
            field === "dateSentToNPML" ? (collected ?? undefined) : undefined
          }
          required={isAFPLabFieldRequired(
            path,
            inheritedData,
            fieldRequirements,
          )}
          error={errors[path]}
          onChange={(value) => updateInheritedSpecimenField(key, field, value)}
        />
      </Box>
    );
  }

  function card(key: SpecimenKey, number: 1 | 2) {
    const entry = inheritedData.specimens[key];
    if (!entry.available) return null;
    const NumberIcon = number === 1 ? Filter1OutlinedIcon : Filter2OutlinedIcon;
    const status = statusFor(key);
    const idPath = `inherited.specimens.${key}.specimenId` as const;
    return (
      <Paper
        component="article"
        key={key}
        variant="outlined"
        aria-label={`Specimen #${number} collection card`}
        sx={{
          border: `1px solid ${BORDER}`,
          bgcolor: "white",
          boxShadow: "none",
          borderRadius: "24px",
          p: { xs: "16px", sm: "18px 22px 16px" },
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
            minHeight: "30px",
          }}
        >
          <NumberIcon
            aria-hidden="true"
            sx={{ fontSize: "22px", color: BLUE, flexShrink: 0 }}
          />
          <Typography
            component="h3"
            sx={{
              color: NAVY,
              fontWeight: 700,
              fontSize: "16px",
              lineHeight: 1.35,
            }}
          >
            {`Specimen #${number} — Stool`}
          </Typography>
          <Chip
            label={status.label}
            size="small"
            sx={{
              ml: "4px",
              bgcolor: status.color,
              color: "white",
              fontWeight: 700,
              borderRadius: "14px",
              height: "24px",
              "& .MuiChip-label": { px: "10px", fontSize: "12px" },
            }}
          />
          <Tooltip
            title={
              canEditInherited
                ? `Remove Specimen #${number}`
                : "Collection information is supplied by NDSS"
            }
          >
            <span style={{ marginLeft: "auto" }}>
              <IconButton
                type="button"
                aria-label={`Remove Specimen #${number}`}
                size="small"
                disabled={!canEditInherited}
                onClick={() => updateSpecimenAvailability(key, false)}
                sx={{ color: "#BA1A1A", "& svg": { fontSize: "23px" } }}
              >
                <DeleteOutlineOutlinedIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: labDemo
              ? "repeat(3, minmax(0,1fr))"
              : "repeat(4, minmax(0,1fr))",
            gap: "16px 24px",
            mt: "22px",
            minWidth: 0,
            "@container (max-width: 650px)": {
              gridTemplateColumns: "repeat(2, minmax(0,1fr))",
            },
            "@container (max-width: 430px)": {
              gridTemplateColumns: "minmax(0,1fr)",
            },
          }}
        >
          {shared ? (
            <TextField
              select
              label="Specimen Type"
              value="Stool"
              required
              size="small"
              slotProps={{
                select: {
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <ScienceOutlinedIcon sx={{ fontSize: 19, color: NAVY }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={inputSx}
            >
              <MenuItem value="Stool">Stool</MenuItem>
            </TextField>
          ) : (
            <TextField
              id={idPath}
              label="Specimen ID"
              value={entry.specimenId}
              size="small"
              required={isAFPLabFieldRequired(
                idPath,
                inheritedData,
                fieldRequirements,
              )}
              error={Boolean(errors[idPath])}
              helperText={errors[idPath]}
              slotProps={{
                input: { readOnly: !canEditInherited },
                htmlInput: { maxLength: 120 },
              }}
              onChange={(event) =>
                updateInheritedSpecimenField(
                  key,
                  "specimenId",
                  event.target.value,
                )
              }
              sx={inputSx}
            />
          )}
          {dateInput(key, "dateCollected", "Date Collected")}
          {dateInput(key, "dateSentToNPML", "Date Sent to Lab")}
          {!labDemo && (
            <Box sx={dateSx}>
              <DateField
                id={`specimens.${key}.dateReceived`}
                label="Date Received at Lab"
                value={formData.specimens[key].dateReceived}
                noFuture
                readOnly={readOnly}
                minDate={
                  inheritedData.specimens[key].dateSentToNPML ??
                  inheritedData.specimens[key].dateCollected ??
                  undefined
                }
                required={isAFPLabFieldRequired(
                  `specimens.${key}.dateReceived`,
                  inheritedData,
                  fieldRequirements,
                )}
                error={errors[`specimens.${key}.dateReceived`]}
                onChange={(value) =>
                  updateSpecimenField(key, "dateReceived", value)
                }
              />
            </Box>
          )}
        </Box>
        <Box sx={{ mt: "16px", display: "flex", justifyContent: "flex-end" }}>
          <Button
            type="button"
            disabled
            startIcon={<CheckCircleOutlinedIcon />}
            sx={{
              borderRadius: "8px",
              fontWeight: 700,
              textTransform: "none",
              "&.Mui-disabled": { bgcolor: "#E0E0E0", color: "#A6A6A6" },
            }}
          >
            Collected
          </Button>
        </Box>
      </Paper>
    );
  }

  return (
    <Accordion
      component="section"
      data-afp-expand-on-error
      disableGutters
      defaultExpanded={false}
      elevation={0}
      slotProps={{ transition: { timeout: 0 } }}
      sx={{
        minWidth: 0,
        border: "1px solid #E5EEFF",
        borderRadius: "22px",
        bgcolor: "white",
        boxShadow: "0 5px 18px rgba(75,86,117,0.06)",
        containerType: "inline-size",
        "&:before": { display: "none" },
        "&.Mui-expanded": { my: 0 },
        "&.MuiAccordion-root": { borderRadius: "22px" },
      }}
    >
      <AccordionSummary
        id={titleId}
        aria-controls={`${titleId}-content`}
        expandIcon={<ExpandMoreIcon sx={{ color: BLUE }} />}
        sx={{
          px: { xs: "16px", sm: "26px" },
          minHeight: "54px",
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            gap: "12px",
            my: "12px",
          },
        }}
      >
        <ScienceOutlinedIcon
          aria-hidden="true"
          sx={{ color: BLUE, fontSize: "27px" }}
        />
        <Typography
          component="span"
          sx={{ color: NAVY, fontSize: "20px", fontWeight: 700 }}
        >
          {AFP_LAB_SECTION_TITLES.stoolSpecimen}
        </Typography>
      </AccordionSummary>
      <AccordionDetails
        sx={{
          px: { xs: "16px", sm: "26px" },
          pt: 0,
          pb: { xs: "22px", sm: "24px" },
        }}
      >
        <Box sx={{ mb: "20px", borderTop: `1px solid ${BORDER}` }} />
        <FormControlLabel
          label="Is specimen available for this case?"
          control={
            <Switch
              checked={available.length > 0}
              disabled={!canEditInherited}
              onChange={(_, checked) => {
                if (checked) updateSpecimenAvailability("specimen1", true);
                else
                  for (const { key } of available)
                    updateSpecimenAvailability(key, false);
              }}
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": { color: BLUE },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  bgcolor: BLUE,
                },
              }}
            />
          }
          sx={{
            m: 0,
            "& .MuiFormControlLabel-label": { color: NAVY, fontSize: "16px" },
          }}
        />
        <Typography
          sx={{
            color: NAVY,
            fontSize: "12px",
            mt: "18px",
            mb: "18px",
            lineHeight: 1.7,
          }}
        >
          Record the collection and dispatch dates for each stool specimen. Two
          specimen slots are available for this case.
        </Typography>
        {shared && first && (
          <TextField
            id={`inherited.specimens.${first}.specimenId`}
            label="Specimen ID"
            value={inheritedData.specimens[first].specimenId}
            size="small"
            required={idRequired}
            error={Boolean(idError)}
            helperText={idError}
            onChange={(event) => {
              for (const { key } of available)
                updateInheritedSpecimenField(
                  key,
                  "specimenId",
                  event.target.value,
                );
            }}
            slotProps={{
              input: { readOnly: !canEditInherited },
              htmlInput: { maxLength: 120 },
            }}
            sx={{ ...inputSx, mb: "20px", maxWidth: "320px", display: "block" }}
          />
        )}
        {!shared && available.length > 1 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            The saved specimen IDs differ. Review them separately.
          </Alert>
        )}
        <Box sx={{ display: "grid", gap: "16px" }}>
          {SPECIMENS.map(({ key, number }) => card(key, number))}
        </Box>
        <Button
          type="button"
          variant="outlined"
          fullWidth
          startIcon={<AddOutlinedIcon />}
          disabled={
            !canEditInherited ||
            available.length === 0 ||
            available.length === 2
          }
          onClick={() => {
            const next = SPECIMENS.find(
              ({ key }) => !inheritedData.specimens[key].available,
            );
            if (next) updateSpecimenAvailability(next.key, true);
          }}
          sx={{
            mt: "16px",
            minHeight: "36px",
            borderColor: "#7FABDE",
            borderRadius: "8px",
            color: BLUE,
            fontWeight: 700,
            textTransform: "none",
            "&.Mui-disabled": { borderColor: "#7FABDE", color: "#94A3B8" },
          }}
        >
          Add Another Specimen
        </Button>
      </AccordionDetails>
    </Accordion>
  );
}
