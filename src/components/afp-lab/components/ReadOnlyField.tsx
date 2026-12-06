import { Box, Typography } from "@mui/material";

import { INHERITED_INFORMATION_UNAVAILABLE } from "../constants/afpLabConstants";

export interface ReadOnlyFieldProps {
  label: string;
  value: string | null | undefined;
}

export default function ReadOnlyField({ label, value }: ReadOnlyFieldProps) {
  const hasValue = value !== null && value !== undefined && value.trim() !== "";

  return (
    <Box
      sx={{
        minWidth: 0,
        py: 0.5,
      }}
    >
      <Typography
        variant="caption"
        component="div"
        sx={{
          color: "text.secondary",
          fontWeight: 500,
          mb: 0.25,
        }}
      >
        {label}
      </Typography>

      <Typography
        variant="body2"
        component="div"
        sx={{
          fontWeight: hasValue ? 600 : 400,

          color: hasValue ? "text.primary" : "text.secondary",

          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap",
        }}
      >
        {hasValue ? value : INHERITED_INFORMATION_UNAVAILABLE}
      </Typography>
    </Box>
  );
}
