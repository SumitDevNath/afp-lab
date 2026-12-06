import { Box, Typography } from "@mui/material";
import { INHERITED_INFORMATION_UNAVAILABLE } from "../constants/afpLabConstants";

export interface ReadOnlyFieldProps {
  label: string;
  value: string | null | undefined;
}
export default function ReadOnlyField({ label, value }: ReadOnlyFieldProps) {
  const hasValue = value !== null && value !== undefined && value.trim() !== "";
  return (
    <Box sx={{ minWidth: 0, py: "2px" }}>
      <Typography
        component="div"
        sx={{ fontSize: "12px", color: "#64748b", fontWeight: 600, mb: "2px" }}
      >
        {label}
      </Typography>
      <Typography
        component="div"
        sx={{
          fontSize: "0.82rem",
          fontWeight: hasValue ? 600 : 400,
          color: hasValue ? "#334155" : "#64748b",
          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap",
        }}
      >
        {hasValue ? value : INHERITED_INFORMATION_UNAVAILABLE}
      </Typography>
    </Box>
  );
}
