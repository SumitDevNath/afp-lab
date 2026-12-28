import type { ReactNode } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Stack,
  Typography,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import { AFP_LAB_REFERENCE_COLORS as C } from "../constants/afpLabStyles";

/** Authoritative supplied wording. Keep all four paragraphs verbatim. */
export const SPECIMEN_GUIDELINES = [
  "Send completed form with stool samples to the National Polio and Measles Laboratory (NPML), Institute of Public Health, Dhaka and ensure sample/s arrive within 72 hours of collection.If there is no stool sample, send form to EPI HQ, Mohakhali, Dhaka; send copy to Civil Surgeon and SIMO. Keep one copy of this form for later review (e.g. during the 60+ Day Follow-up Exam).",
  "AFP cases to be investigated, and 2 stool samples to be collected as soon as possible. The 2ND stool sample to be collected 24 hours or more after collection of 1ST sample.",
  "Each stool sample must be sufficient in quantity (at least 8 grams, or half an adult thumb, or half the container), sealed in separate containers, labeled with the AFP case name, case ID number, and collection date.",
  "Samples to be maintained COLD in specimen carrier with 4 icepacks at <8°C immediately after collection and until arrival at IPH, Dhaka. Icepacks to be changed every 24 hours.",
] as const;

const PANEL_COLOR = "#F2F7FD";
const PANEL_BORDER = "#CFE0F3";
const ACCENT = "#1565C0";

interface GuidelineColumnProps {
  title: string;
  icon: ReactNode;
  paragraphs: readonly string[];
}

/** Matches the supplied Figma reference without rewriting the guideline text. */
function GuidelineColumn({ title, icon, paragraphs }: GuidelineColumnProps) {
  return (
    <Box sx={{ p: { xs: "17px", sm: "20px", lg: "23px" }, minWidth: 0 }}>
      <Stack
        direction="row"
        spacing={1.1}
        sx={{ alignItems: "center", mb: 1.6 }}
      >
        <Box
          aria-hidden="true"
          sx={{
            color: ACCENT,
            display: "flex",
            alignItems: "center",
            "& .MuiSvgIcon-root": { fontSize: 20 },
          }}
        >
          {icon}
        </Box>
        <Typography
          component="h3"
          sx={{
            color: ACCENT,
            fontWeight: 700,
            fontSize: { xs: "14px", sm: "15px" },
            lineHeight: 1.4,
          }}
        >
          {title}
        </Typography>
      </Stack>

      <Stack
        component="ul"
        spacing={1.25}
        sx={{ listStyle: "none", m: 0, p: 0 }}
      >
        {paragraphs.map((paragraph) => (
          <Box
            component="li"
            key={paragraph}
            sx={{
              display: "grid",
              gridTemplateColumns: "12px minmax(0, 1fr)",
              gap: 1.2,
              alignItems: "start",
              minWidth: 0,
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 6,
                height: 6,
                mt: "9px",
                ml: "2px",
                borderRadius: "50%",
                bgcolor: ACCENT,
              }}
            />
            <Typography
              component="p"
              sx={{
                m: 0,
                color: "#334155",
                fontSize: { xs: "12.5px", sm: "13px" },
                lineHeight: 1.7,
                overflowWrap: "anywhere",
              }}
            >
              {paragraph}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

export default function SpecimenGuidelines() {
  return (
    <Accordion
      defaultExpanded={false}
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
          minHeight: "54px",
          px: { xs: "14px", sm: "20px" },
          "&.Mui-expanded": { minHeight: "54px" },
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            my: "12px",
            gap: "10px",
          },
          "& .MuiAccordionSummary-content.Mui-expanded": { my: "12px" },
        }}
      >
        <InfoOutlinedIcon
          sx={{ fontSize: 19, color: C.blue }}
          aria-hidden="true"
        />
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: "13px", sm: "14px" },
            color: C.heading,
          }}
        >
          Specimen Collection and Transportation Guidelines
        </Typography>
      </AccordionSummary>

      <AccordionDetails
        id="afp-lab-guideline-content"
        sx={{
          px: { xs: "11px", sm: "16px" },
          pt: 0,
          pb: { xs: "11px", sm: "16px" },
          containerType: "inline-size",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            "@container (min-width: 820px)": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            },
            bgcolor: PANEL_COLOR,
            border: `1px solid ${PANEL_BORDER}`,
            borderRadius: "16px",
            overflow: "hidden",
            minWidth: 0,
          }}
        >
          <GuidelineColumn
            title="Collection & packaging"
            icon={<Inventory2OutlinedIcon />}
            paragraphs={SPECIMEN_GUIDELINES.slice(1)}
          />
          <Box
            sx={{
              minWidth: 0,
              borderTop: `1px solid ${PANEL_BORDER}`,
              "@container (min-width: 820px)": {
                borderTop: 0,
                borderLeft: `1px solid ${PANEL_BORDER}`,
              },
            }}
          >
            <GuidelineColumn
              title="Dispatch & reporting"
              icon={<LocalShippingOutlinedIcon />}
              paragraphs={SPECIMEN_GUIDELINES.slice(0, 1)}
            />
          </Box>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}
