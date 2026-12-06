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
import ReadOnlyField from "../components/ReadOnlyField";
import SpecimenHeader from "../components/SpecimenHeader";

import DateField from "../fields/DateField";

import { useAFPLabForm } from "../hooks/useAFPLabForm";

import {
  AFP_LAB_SECTION_TITLES,
  INHERITED_INFORMATION_UNAVAILABLE,
  SPECIMENS,
  SPECIMEN_FIELD_LABELS,
} from "../constants/afpLabConstants";

import { isAFPLabFieldConfiguredRequired } from "../constants/fieldRequirements";

import type { SpecimenKey, SpecimenFieldPath } from "../types/afpLab.types";

const INHERITED_DATE_FIELDS = [
  {
    key: "dateCollected",
    label: "Date collected",
  },
  {
    key: "dateSentToNPML",
    label: "Date Sent to NPML",
  },
] as const;

export default function StoolSpecimenSection() {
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

  function renderReceivingDateField(
    specimenKey: SpecimenKey,
    specimenLabel: string,
  ) {
    const inheritedSpecimen = inheritedData.specimens[specimenKey];

    const specimen = formData.specimens[specimenKey];

    const fieldPath: SpecimenFieldPath = `specimens.${specimenKey}.dateReceived`;

    const available = inheritedSpecimen.available;

    const required =
      available &&
      isAFPLabFieldConfiguredRequired(fieldPath, fieldRequirements);

    return (
      <DateField
        id={fieldPath}
        label={`${SPECIMEN_FIELD_LABELS.dateReceived} — ${specimenLabel}`}
        value={available ? specimen.dateReceived : ""}
        onChange={(value) =>
          updateSpecimenField(specimenKey, "dateReceived", value)
        }
        required={required}
        disabled={!available}
        readOnly={readOnly}
        disableFuture
        error={available ? errors[fieldPath] : undefined}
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
          aria-label="Stool specimen collection information"
          sx={{
            tableLayout: "fixed",
            width: "100%",

            "& .MuiTableCell-root": {
              px: 2,
              py: 1.5,
              verticalAlign: "middle",
              borderColor: "divider",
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
                Specimen Information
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
                  />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {INHERITED_DATE_FIELDS.map((field) => (
              <TableRow key={field.key}>
                <TableCell
                  component="th"
                  scope="row"
                  sx={{
                    fontWeight: 500,
                  }}
                >
                  <Stack spacing={0.25}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                      }}
                    >
                      {field.label}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                      }}
                    >
                      Read-only
                    </Typography>
                  </Stack>
                </TableCell>

                {SPECIMENS.map(({ key }) => {
                  const value = inheritedData.specimens[key][field.key];

                  return (
                    <TableCell key={key}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: value ? 600 : 400,

                          color: value ? "text.primary" : "text.secondary",
                        }}
                      >
                        {value || INHERITED_INFORMATION_UNAVAILABLE}
                      </Typography>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}

            <TableRow
              sx={{
                bgcolor: "action.hover",
              }}
            >
              <TableCell component="th" scope="row">
                <Stack spacing={0.25}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: "primary.main",
                    }}
                  >
                    {SPECIMEN_FIELD_LABELS.dateReceived}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                    }}
                  >
                    To be completed at NPML, IPH, Dhaka
                  </Typography>
                </Stack>
              </TableCell>

              {SPECIMENS.map(({ key, label }) => (
                <TableCell
                  key={key}
                  sx={{
                    verticalAlign: "top !important",
                  }}
                >
                  {renderReceivingDateField(key, label)}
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
          const specimen = inheritedData.specimens[key];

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
                <SpecimenHeader label={label} specimen={specimen} />

                {INHERITED_DATE_FIELDS.map((field) => (
                  <ReadOnlyField
                    key={field.key}
                    label={field.label}
                    value={specimen[field.key]}
                  />
                ))}

                <Divider />

                {renderReceivingDateField(key, label)}
              </Stack>
            </Box>
          );
        })}
      </Box>
    );
  }

  return (
    <SectionCard
      title={AFP_LAB_SECTION_TITLES.stoolSpecimen}
      subtitle="Specimen collection, transportation and laboratory receiving"
      icon={<BiotechOutlinedIcon />}
    >
      <Stack spacing={2}>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
          }}
        >
          Collection and dispatch information is inherited from Specimen
          Management. Receiving dates are completed at NPML, IPH, Dhaka.
        </Typography>

        {isDesktop ? renderDesktopLayout() : renderMobileLayout()}

        {hasUnavailableSpecimen && (
          <Alert severity="info">
            One or more specimen records are unavailable. Laboratory receiving
            inputs for unavailable specimens are disabled.
          </Alert>
        )}
      </Stack>
    </SectionCard>
  );
}
