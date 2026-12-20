import { useId } from "react";
import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { AFP_LAB_REFERENCE_COLORS } from "../constants/afpLabStyles";

export interface SectionCardProps {
  title: string;
  subtitle?: string | undefined;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  showDivider?: boolean;
}

/** Icon-led section heading above its content cards, retaining the supplied SVG layout. */
export default function SectionCard({
  title,
  subtitle,
  icon,
  actions,
  children,
}: SectionCardProps) {
  const titleId = useId();

  return (
    <Box
      component="section"
      aria-labelledby={titleId}
      sx={{
        minWidth: 0,
        bgcolor: "white",
        p: 2,
        borderRadius: 1,
        border: `1px solid ${AFP_LAB_REFERENCE_COLORS.border}`,
      }}
    >
      <Stack
        direction="row"
        spacing={1.25}
        sx={{ alignItems: "center", mb: "10px", minWidth: 0 }}
      >
        {icon && (
          <Box
            aria-hidden="true"
            sx={{
              width: 34,
              height: 34,
              flexShrink: 0,
              borderRadius: "8px",
              border: `1px solid ${AFP_LAB_REFERENCE_COLORS.border}`,
              display: "grid",
              placeItems: "center",
              bgcolor: AFP_LAB_REFERENCE_COLORS.badgeBackground,
              color: AFP_LAB_REFERENCE_COLORS.blue,
              "& .MuiSvgIcon-root": { fontSize: 22 },
            }}
          >
            {icon}
          </Box>
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            id={titleId}
            component="h2"
            sx={{
              m: 0,
              color: AFP_LAB_REFERENCE_COLORS.heading,
              fontWeight: 700,
              fontSize: { xs: "15px", sm: "17px" },
              lineHeight: 1.35,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              sx={{
                color: AFP_LAB_REFERENCE_COLORS.muted,
                fontSize: "12px",
                mt: "2px",
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
      </Stack>
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
