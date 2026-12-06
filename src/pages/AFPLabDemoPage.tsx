import { useState } from "react";

import type { Dayjs } from "dayjs";

import {
  Alert,
  Box,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export default function AFPLabDemoPage() {
  const [testDate, setTestDate] = useState<Dayjs | null>(null);

  return (
    <Container
      component="main"
      maxWidth="lg"
      sx={{
        py: {
          xs: 2,
          sm: 3,
          md: 4,
        },
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          p: {
            xs: 2,
            sm: 3,
          },
        }}
      >
        <Stack spacing={3}>
          <Stack
            direction="row"
            spacing={2}
            sx={{
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                borderRadius: 2,
                width: 52,
                height: 52,
                flexShrink: 0,
              }}
            >
              <BiotechOutlinedIcon fontSize="large" />
            </Box>

            <Box>
              <Typography variant="h5" component="h1">
                AFP Laboratory Module
              </Typography>

              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                National Disease Surveillance System (NDSS)
              </Typography>
            </Box>
          </Stack>

          <Divider />

          <Alert severity="info">
            Frontend development environment. Do not enter real patient
            information.
          </Alert>

          <Box>
            <Typography variant="h6" component="h2" gutterBottom>
              Environment Setup
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                mb: 2,
              }}
            >
              Phase 1 — Project initialization and configuration.
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{
                flexWrap: "wrap",
              }}
            >
              {[
                "React",
                "TypeScript",
                "Vite",
                "Material UI",
                "Emotion",
                "MUI X Date Pickers",
                "Day.js",
              ].map((technology) => (
                <Chip
                  key={technology}
                  label={technology}
                  variant="outlined"
                  color="primary"
                  size="small"
                />
              ))}
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle1" component="h2" gutterBottom>
              Date Picker Verification
            </Typography>

            <Box sx={{ maxWidth: 320 }}>
              <DatePicker
                label="Test Date"
                value={testDate}
                onChange={(newValue) => {
                  setTestDate(newValue);
                }}
                format="DD-MM-YYYY"
                disableFuture
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: "small",
                  },
                }}
              />
            </Box>
          </Box>

          <Divider />

          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
            }}
          >
            <CheckCircleOutlinedIcon color="success" />

            <Typography
              variant="body2"
              sx={{
                color: "success.main",
                fontWeight: 600,
              }}
            >
              Frontend environment initialized.
            </Typography>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}
