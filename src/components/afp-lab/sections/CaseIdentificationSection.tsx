import { Box, Chip } from "@mui/material";

import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import SectionCard from "../components/SectionCard";
import ReadOnlyField from "../components/ReadOnlyField";

import { useAFPLabForm } from "../hooks/useAFPLabForm";

import { AFP_LAB_SECTION_TITLES } from "../constants/afpLabConstants";

export default function CaseIdentificationSection() {
  const { inheritedData } = useAFPLabForm();

  const caseInformation = inheritedData.caseIdentification;

  const fields = [
    {
      label: "Case ID",
      value: caseInformation.caseId,
    },
    {
      label: "Patient Name",
      value: caseInformation.patientName,
    },
    {
      label: "Father's Name",
      value: caseInformation.fatherName,
    },
    {
      label: "Date of Birth",
      value: caseInformation.dateOfBirth,
    },
    {
      label: "Sex",
      value: caseInformation.sex,
    },
    {
      label: "District",
      value: caseInformation.district,
    },
    {
      label: "Upazila/Municipality/City Corporation",
      value: caseInformation.upazilaMunicipalityCityCorporation,
    },
  ];

  return (
    <SectionCard
      title={AFP_LAB_SECTION_TITLES.caseIdentification}
      subtitle="Case information inherited from NDSS"
      icon={<BadgeOutlinedIcon />}
      actions={
        <Chip
          icon={<LockOutlinedIcon />}
          label="Read-only"
          variant="outlined"
          size="small"
        />
      }
    >
      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
            md: "repeat(3, minmax(0, 1fr))",
          },

          columnGap: 3,
          rowGap: 2,
        }}
      >
        {fields.map(({ label, value }) => (
          <ReadOnlyField key={label} label={label} value={value} />
        ))}
      </Box>
    </SectionCard>
  );
}
