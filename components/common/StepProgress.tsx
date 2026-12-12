import React from "react";
import { Box, LinearProgress, Typography } from "@mui/material";

interface StepProgressProps {
  step: number;
  total: number;
  label: string;
}

/** "Step 2 of 3 · Your business" with a bar. Announced to screen readers as a progress bar. */
const StepProgress: React.FC<StepProgressProps> = ({ step, total, label }) => (
  <Box sx={{ mb: 2 }}>
    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
      Step {step} of {total} · {label}
    </Typography>
    <LinearProgress
      variant="determinate"
      value={(step / total) * 100}
      aria-label={`Step ${step} of ${total}`}
      sx={{ height: 6, borderRadius: 3 }}
    />
  </Box>
);

export default StepProgress;
