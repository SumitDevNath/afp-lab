import { Box, Button, Paper, Stack, Typography } from "@mui/material";

export interface FormActionsProps {
  readOnly: boolean;

  canPreview: boolean;
  previewOpen: boolean;
  previewId: string;

  onReset: () => void;
  onTogglePreview: () => void;
}

export default function FormActions({
  readOnly,
  canPreview,
  previewOpen,
  previewId,
  onReset,
  onTogglePreview,
}: FormActionsProps) {
  if (readOnly) {
    return null;
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        p: {
          xs: 2,
          sm: 2.5,
        },
        borderRadius: 2,
        borderColor: "divider",
      }}
    >
      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        spacing={2}
        sx={{
          alignItems: {
            xs: "stretch",
            md: "center",
          },
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
            }}
          >
            Fields marked with{" "}
            <Box
              component="span"
              sx={{
                color: "error.main",
                fontWeight: 600,
              }}
            >
              *
            </Box>{" "}
            are required.
          </Typography>

          <Typography
            variant="caption"
            component="div"
            sx={{
              color: "text.secondary",
              mt: 0.5,
            }}
          >
            Frontend validation only. No data will be submitted to a server.
          </Typography>
        </Box>

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          spacing={1.5}
          sx={{
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="button"
            variant="outlined"
            color="inherit"
            onClick={onReset}
          >
            Reset Form
          </Button>

          <Button
            type="button"
            variant="outlined"
            disabled={!canPreview}
            aria-controls={previewId}
            aria-expanded={canPreview && previewOpen}
            onClick={onTogglePreview}
          >
            {previewOpen && canPreview ? "Hide JSON Preview" : "JSON Preview"}
          </Button>

          <Button
            type="submit"
            variant="contained"
            sx={{
              minWidth: {
                sm: 140,
              },
            }}
          >
            Submit Form
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
