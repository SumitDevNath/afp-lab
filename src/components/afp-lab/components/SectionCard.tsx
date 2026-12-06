import { useId } from "react";
import type { ReactNode } from "react";

import { Box, Divider, Paper, Stack, Typography } from "@mui/material";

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

        p: {
          xs: 2,
          sm: 2.5,
          md: 3,
        },

        borderColor: "divider",
        borderRadius: 2,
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
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: "center",
              minWidth: 0,
            }}
          >
            {icon && (
              <Box
                aria-hidden="true"
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  bgcolor: "action.selected",
                  color: "primary.main",
                  borderRadius: 1.5,
                }}
              >
                {icon}
              </Box>
            )}

            <Box sx={{ minWidth: 0 }}>
              <Typography
                id={titleId}
                variant="h6"
                component="h2"
                sx={{
                  overflowWrap: "anywhere",
                }}
              >
                {title}
              </Typography>

              {subtitle && (
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    mt: 0.25,
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>

          {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
        </Stack>

        {showDivider && <Divider />}

        <Box sx={{ minWidth: 0 }}>{children}</Box>
      </Stack>
    </Paper>
  );
}
