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
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard API is unavailable.");
      }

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
        p: {
          xs: 2,
          sm: 2.5,
          md: 3,
        },
        borderRadius: 2,
        borderColor: "divider",
        minWidth: 0,
      }}
    >
      <Stack spacing={2}>
        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          spacing={1.5}
          sx={{
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography variant="h6" component="h2">
              JSON Preview
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                mt: 0.25,
              }}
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

        <Alert severity="info">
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
            bgcolor: "#111827",
            color: "#E5E7EB",
            borderRadius: 1.5,
            border: 1,
            borderColor: "#374151",
            fontFamily: 'Consolas, "Courier New", monospace',
            fontSize: {
              xs: "0.75rem",
              sm: "0.85rem",
            },
            lineHeight: 1.7,
            maxHeight: 480,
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
    <Box
      id={id}
      sx={{
        minWidth: 0,
      }}
    >
      <Collapse in={open && payload !== null} timeout="auto" unmountOnExit>
        {payload !== null && <JsonPreviewContent payload={payload} />}
      </Collapse>
    </Box>
  );
}
