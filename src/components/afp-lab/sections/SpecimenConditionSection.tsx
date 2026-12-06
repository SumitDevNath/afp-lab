import {
  Alert,
  Box,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";

import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";

import SectionCard from "../components/SectionCard";
import SpecimenHeader from "../components/SpecimenHeader";

import YesNoField from "../fields/YesNoField";
import TextInputField from "../fields/TextInputField";

import { useAFPLabForm } from "../hooks/useAFPLabForm";

import {
  AFP_LAB_SECTION_TITLES,
  SPECIMENS,
  SPECIMEN_CONDITION_FIELDS,
  SPECIMEN_FIELD_LABELS,
} from "../constants/afpLabConstants";

import { isAFPLabFieldConfiguredRequired } from "../constants/fieldRequirements";

import type {
  SpecimenKey,
  SpecimenConditionField,
  SpecimenFieldPath,
} from "../types/afpLab.types";

export default function SpecimenConditionSection() {
  const theme = useTheme();

  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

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
    specimenKey: SpecimenKey,
    specimenLabel: string,
    field: SpecimenConditionField,
    hideLabel = false,
  ) {
    const inheritedSpecimen = inheritedData.specimens[specimenKey];

    const specimen = formData.specimens[specimenKey];

    const available = inheritedSpecimen.available;

    const fieldPath: SpecimenFieldPath = `specimens.${specimenKey}.${field}`;

    const required =
      available &&
      isAFPLabFieldConfiguredRequired(fieldPath, fieldRequirements);

    const fieldLabel = SPECIMEN_FIELD_LABELS[field];

    const accessibleLabel = `${fieldLabel} — ${specimenLabel}`;

    return (
      <Stack
        direction="row"
        spacing={0.75}
        sx={{
          alignItems: "flex-start",
          minWidth: 0,
        }}
      >
        {hideLabel && required && (
          <Typography
            component="span"
            aria-hidden="true"
            sx={{
              color: "error.main",
              fontWeight: 600,
              pt: 0.75,
              flexShrink: 0,
            }}
          >
            *
          </Typography>
        )}

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <YesNoField
            id={fieldPath}
            label={
              hideLabel
                ? `${accessibleLabel}${required ? " (required)" : ""}`
                : fieldLabel
            }
            value={available ? specimen[field] : null}
            onChange={(value) => updateSpecimenField(specimenKey, field, value)}
            required={required}
            disabled={!available}
            readOnly={readOnly}
            error={available ? errors[fieldPath] : undefined}
            hideLabel={hideLabel}
          />
        </Box>
      </Stack>
    );
  }

  function renderResultField(specimenKey: SpecimenKey, specimenLabel: string) {
    const inheritedSpecimen = inheritedData.specimens[specimenKey];

    const specimen = formData.specimens[specimenKey];

    const available = inheritedSpecimen.available;

    const fieldPath: SpecimenFieldPath = `specimens.${specimenKey}.result`;

    const required =
      available &&
      isAFPLabFieldConfiguredRequired(fieldPath, fieldRequirements);

    return (
      <TextInputField
        id={fieldPath}
        label={`Result — ${specimenLabel}`}
        value={available ? specimen.result : ""}
        onChange={(value) => updateSpecimenField(specimenKey, "result", value)}
        required={required}
        disabled={!available}
        readOnly={readOnly}
        error={available ? errors[fieldPath] : undefined}
        multiline
        minRows={2}
      />
    );
  }

  function renderDesktopLayout() {
    return (
      <TableContainer
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 1.5,
          overflowX: "auto",
        }}
      >
        <Table
          size="small"
          aria-label="Condition of stool specimens"
          sx={{
            width: "100%",
            tableLayout: "fixed",

            "& .MuiTableCell-root": {
              px: 2,
              py: 1.5,
              borderColor: "divider",
              verticalAlign: "top",
              overflowWrap: "anywhere",
            },

            "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root":
              {
                borderBottom: 0,
              },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell
                scope="col"
                sx={{
                  width: "28%",
                  bgcolor: "background.default",
                  fontWeight: 600,
                }}
              >
                Condition of Specimens
              </TableCell>

              {SPECIMENS.map(({ key, label }) => (
                <TableCell
                  key={key}
                  scope="col"
                  sx={{
                    width: "36%",
                    bgcolor: "background.default",
                  }}
                >
                  <SpecimenHeader
                    label={label}
                    specimen={inheritedData.specimens[key]}
                    showSpecimenId={false}
                  />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {SPECIMEN_CONDITION_FIELDS.map((field) => (
              <TableRow key={field.key}>
                <TableCell component="th" scope="row">
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      pt: 0.75,
                    }}
                  >
                    {field.label}
                  </Typography>
                </TableCell>

                {SPECIMENS.map(({ key, label }) => (
                  <TableCell key={key}>
                    {renderConditionField(key, label, field.key, true)}
                  </TableCell>
                ))}
              </TableRow>
            ))}

            <TableRow>
              <TableCell
                component="th"
                scope="row"
                sx={{
                  bgcolor: "action.hover",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "primary.main",
                  }}
                >
                  {SPECIMEN_FIELD_LABELS.result}
                </Typography>
              </TableCell>

              {SPECIMENS.map(({ key, label }) => (
                <TableCell
                  key={key}
                  sx={{
                    bgcolor: "action.hover",
                  }}
                >
                  {renderResultField(key, label)}
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  function renderMobileLayout() {
    return (
      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
          },

          gap: 2,
        }}
      >
        {SPECIMENS.map(({ key, label }) => {
          const inheritedSpecimen = inheritedData.specimens[key];

          return (
            <Box
              key={key}
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 1.5,
                p: 1.5,
                minWidth: 0,
              }}
            >
              <Stack spacing={2}>
                <SpecimenHeader
                  label={label}
                  specimen={inheritedSpecimen}
                  showSpecimenId={false}
                />

                {SPECIMEN_CONDITION_FIELDS.map((field) => (
                  <Box key={field.key}>
                    {renderConditionField(key, label, field.key)}
                  </Box>
                ))}

                <Divider />

                {renderResultField(key, label)}
              </Stack>
            </Box>
          );
        })}
      </Box>
    );
  }

  return (
    <SectionCard
      title={AFP_LAB_SECTION_TITLES.specimenCondition}
      subtitle={AFP_LAB_SECTION_TITLES.laboratoryUse}
      icon={<BiotechOutlinedIcon />}
    >
      <Stack spacing={2}>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
          }}
        >
          Assess and record the condition and laboratory result of each stool
          specimen independently.
        </Typography>

        {isDesktop ? renderDesktopLayout() : renderMobileLayout()}

        {hasUnavailableSpecimen && (
          <Alert severity="info">
            Condition assessment and result entry are disabled for unavailable
            specimen records.
          </Alert>
        )}
      </Stack>
    </SectionCard>
  );
}
