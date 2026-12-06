import { useId } from "react";
import type { ReactNode } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";
import { AFP_LAB_COLORS, AFP_LAB_FONT_FAMILY } from "../constants/afpLabStyles";

export interface SectionCardProps {
  title: string;
  subtitle?: string | undefined;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  showDivider?: boolean;
}

export default function SectionCard({
  title,
  subtitle,
  icon,
  actions,
  children,
  showDivider = true,
}: SectionCardProps) {
  const titleId = useId();
  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby={titleId}
      sx={{
        minWidth: 0,
        overflow: "hidden",
        borderRadius: "12px",
        borderColor: AFP_LAB_COLORS.cardBorder,
        bgcolor: "#ffffff",
        boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
        fontFamily: AFP_LAB_FONT_FAMILY,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{
          px: "20px",
          py: "12px",
          "@media (min-width: 640px)": { px: "28px" },
          borderBottom: showDivider ? "1px solid" : "none",
          borderColor: AFP_LAB_COLORS.headerBorder,
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            id={titleId}
            component="h2"
            sx={{
              m: 0,
              fontSize: "18px",
              fontWeight: 700,
              color: AFP_LAB_COLORS.navy,
              overflowWrap: "anywhere",
            }}
          >
            {icon && (
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  verticalAlign: "middle",
                  mr: "8px",
                  lineHeight: 1,
                  color: AFP_LAB_COLORS.icon,
                  "& .MuiSvgIcon-root": { fontSize: "20px" },
                }}
              >
                {icon}
              </Box>
            )}
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{ mt: 0.25, color: "#64748b", fontSize: "0.78rem" }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
      </Stack>
      <Box
        sx={{
          minWidth: 0,
          px: "20px",
          py: "20px",
          "@media (min-width: 640px)": { px: "28px" },
          "& .MuiTableCell-root": {
            fontSize: "0.78rem",
            borderColor: AFP_LAB_COLORS.headerBorder,
          },
          "& .MuiTableCell-head": {
            color: AFP_LAB_COLORS.navy,
            fontWeight: 700,
          },
          "& .MuiTableContainer-root": {
            borderColor: AFP_LAB_COLORS.cardBorder,
            borderRadius: "8px",
          },
        }}
      >
        {children}
      </Box>
    </Paper>
  );
}
