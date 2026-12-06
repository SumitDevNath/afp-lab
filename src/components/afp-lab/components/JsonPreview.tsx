import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Collapse,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import type { AFPLabPayload } from "../utils/payloadUtils";
import { AFP_LAB_COLORS } from "../constants/afpLabStyles";

export interface JsonPreviewProps {
  id: string;
  open: boolean;
  payload: AFPLabPayload | null;
}
interface JsonPreviewContentProps {
  payload: AFPLabPayload;
}
type CopyStatus = "idle" | "success" | "error";

function JsonPreviewContent({ payload }: JsonPreviewContentProps) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const formattedJson = JSON.stringify(payload, null, 2);
  async function handleCopy(): Promise<void> {
    setCopyStatus("idle");
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText)
        throw new Error("Clipboard API is unavailable.");
      await navigator.clipboard.writeText(formattedJson);
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
    }
  }
  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label="Laboratory JSON payload preview"
      sx={{
        p: { xs: "16px", sm: "20px", md: "24px" },
        borderRadius: "12px",
        borderColor: AFP_LAB_COLORS.cardBorder,
        minWidth: 0,
      }}
    >
      <Stack spacing={2}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            alignItems: { xs: "stretch", sm: "center" },
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography
              component="h2"
              sx={{
                color: AFP_LAB_COLORS.navy,
                fontSize: "0.95rem",
                fontWeight: 700,
              }}
            >
              JSON Preview
            </Typography>
            <Typography
              sx={{ color: "#64748b", mt: 0.25, fontSize: "0.72rem" }}
            >
              Validated and normalized laboratory payload.
            </Typography>
          </Box>
          <Button
            type="button"
            variant="outlined"
            size="small"
            onClick={() => {
              void handleCopy();
            }}
          >
            {copyStatus === "success" ? "Copied" : "Copy JSON"}
          </Button>
        </Stack>
        <Divider />
        <Alert severity="info" variant="outlined">
          Development payload only. The NDSS API contract has not yet been
          finalized.
        </Alert>
        {copyStatus === "success" && (
          <Alert severity="success" role="status">
            JSON copied to the clipboard.
          </Alert>
        )}
        {copyStatus === "error" && (
          <Alert severity="warning">
            Automatic copying was unavailable. Please select and copy the JSON
            manually.
          </Alert>
        )}
        <Box
          component="pre"
          tabIndex={0}
          aria-label="Formatted JSON payload"
          sx={{
            m: 0,
            p: 2,
            bgcolor: "#0f172a",
            color: "#e2e8f0",
            borderRadius: "8px",
            fontFamily: "Consolas, 'Courier New', monospace",
            fontSize: "0.72rem",
            lineHeight: 1.55,
            maxHeight: 600,
            overflow: "auto",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            userSelect: "text",
          }}
        >
          {formattedJson}
        </Box>
      </Stack>
    </Paper>
  );
}
export default function JsonPreview({ id, open, payload }: JsonPreviewProps) {
  return (
    <Box id={id} sx={{ minWidth: 0 }}>
      <Collapse in={open && payload !== null} timeout="auto" unmountOnExit>
        {payload !== null && <JsonPreviewContent payload={payload} />}
      </Collapse>
    </Box>
  );
}
