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
import { isAFPLabFieldRequired } from "../utils/fieldApplicability";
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
    key: SpecimenKey,
    specimenLabel: string,
    field: SpecimenConditionField,
    hideLabel = false,
  ) {
    const path: SpecimenFieldPath = `specimens.${key}.${field}`;
    const available = inheritedData.specimens[key].available;
    const required = isAFPLabFieldRequired(
      path,
      inheritedData,
      fieldRequirements,
    );
    const label = SPECIMEN_FIELD_LABELS[field];
    return (
      <Stack direction="row" spacing={0.75} sx={{ alignItems: "flex-start" }}>
        {hideLabel && required && (
          <Typography
            aria-hidden="true"
            sx={{ color: "error.main", fontSize: "0.78rem" }}
          >
            *
          </Typography>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <YesNoField
            id={path}
            label={
              hideLabel
                ? `${label} — ${specimenLabel}${required ? " (required)" : ""}`
                : label
            }
            value={available ? formData.specimens[key][field] : null}
            onChange={(value) => updateSpecimenField(key, field, value)}
            required={required}
            disabled={!available}
            readOnly={readOnly}
            error={available ? errors[path] : undefined}
            hideLabel={hideLabel}
          />
        </Box>
      </Stack>
    );
  }
  function renderResultField(key: SpecimenKey, specimenLabel: string) {
    const path: SpecimenFieldPath = `specimens.${key}.result`;
    const available = inheritedData.specimens[key].available;
    return (
      <TextInputField
        id={path}
        label={`${SPECIMEN_FIELD_LABELS.result} — ${specimenLabel}`}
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
            tableLayout: "fixed",
            width: "100%",
            "& .MuiTableCell-root": {
              px: 2,
              py: 1.5,
              verticalAlign: "top",
              borderColor: "divider",
              overflowWrap: "anywhere",
            },
            "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root":
              { borderBottom: 0 },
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
                Condition
              </TableCell>
              {SPECIMENS.map(({ key, label }) => (
                <TableCell
                  key={key}
                  scope="col"
                  sx={{ width: "36%", bgcolor: "background.default" }}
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
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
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
            <TableRow sx={{ bgcolor: "action.hover" }}>
              <TableCell component="th" scope="row">
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: "primary.main" }}
                >
                  Result
                </Typography>
              </TableCell>
              {SPECIMENS.map(({ key, label }) => (
                <TableCell key={key}>{renderResultField(key, label)}</TableCell>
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
        {SPECIMENS.map(({ key, label }) => (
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
                specimen={inheritedData.specimens[key]}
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
        ))}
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
        {isDesktop ? renderDesktopLayout() : renderMobileLayout()}
        {hasUnavailableSpecimen && (
          <Alert severity="info">
            One or more specimen records are unavailable. Laboratory condition
            and result inputs for unavailable specimens are disabled.
          </Alert>
        )}
      </Stack>
    </SectionCard>
  );
}
