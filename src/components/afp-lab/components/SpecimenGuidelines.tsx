import {
  Accordion, AccordionDetails, AccordionSummary,
  Divider, Stack, Typography,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { AFP_LAB_REFERENCE_COLORS as C } from "../constants/afpLabStyles";

/** Authoritative supplied wording. Do not abbreviate or paraphrase. */
export const SPECIMEN_GUIDELINES = [
  "Send completed form with stool samples to the National Polio and Measles Laboratory (NPML), Institute of Public Health, Dhaka and ensure sample/s arrive within 72 hours of collection.If there is no stool sample, send form to EPI HQ, Mohakhali, Dhaka; send copy to Civil Surgeon and SIMO. Keep one copy of this form for later review (e.g. during the 60+ Day Follow-up Exam).",
  "AFP cases to be investigated, and 2 stool samples to be collected as soon as possible. The 2ND stool sample to be collected 24 hours or more after collection of 1ST sample.",
  "Each stool sample must be sufficient in quantity (at least 8 grams, or half an adult thumb, or half the container), sealed in separate containers, labeled with the AFP case name, case ID number, and collection date.",
  "Samples to be maintained COLD in specimen carrier with 4 icepacks at <8°C immediately after collection and until arrival at IPH, Dhaka. Icepacks to be changed every 24 hours.",
] as const;

export default function SpecimenGuidelines() {
  return (
    <Accordion
      defaultExpanded
      disableGutters
      elevation={0}
      sx={{
        border: `1px solid ${C.border}`,
        borderRadius: "12px !important",
        bgcolor: C.paper,
        overflow: "hidden",
        "&::before": { display: "none" },
        "&.Mui-expanded": { my: 0 },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon sx={{ color: C.blue, fontSize: 21 }} />}
        aria-controls="afp-lab-guideline-content"
        id="afp-lab-guideline-header"
        sx={{
          minHeight: "58px", px: { xs: "16px", sm: "24px" },
          "&.Mui-expanded": { minHeight: "58px" },
          "& .MuiAccordionSummary-content": { alignItems: "center", my: "12px", gap: "10px" },
          "& .MuiAccordionSummary-content.Mui-expanded": { my: "12px" },
        }}
      >
        <InfoOutlinedIcon sx={{ fontSize: 19, color: C.blue }} aria-hidden="true" />
        <Typography sx={{ fontWeight: 700, fontSize: { xs: "13px", sm: "14px" }, color: C.heading }}>
          Specimen Collection and Transportation Guidelines
        </Typography>
      </AccordionSummary>
      <AccordionDetails id="afp-lab-guideline-content" sx={{ px: { xs: "16px", sm: "24px" }, pt: 0, pb: "20px" }}>
        <Divider sx={{ borderColor: C.divider, mb: 2 }} />
        <Stack spacing={1.5} sx={{ minWidth: 0 }}>
          {SPECIMEN_GUIDELINES.map((paragraph) => (
            <Typography key={paragraph} component="p" sx={{ m: 0, fontSize: "12px", lineHeight: 1.7, color: C.muted }}>
              {paragraph}
            </Typography>
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
