"use client";

import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { COLORS } from "@/constants/colors";
import { todayIso, useHolidays } from "@/hooks/useHolidays";

const REASON_MAX = 500;

/** "2027-03-03" → "Wed, 3 Mar 2027", read as a calendar date (no time-zone shift). */
const formatDay = (iso: string): string => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/** Days the provider is closed. Customers cannot book on these days. */
const HolidaysCard: React.FC = () => {
  const { holidays, isLoading, loadError, add, remove } = useHolidays();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [formError, setFormError] = useState("");

  const handleAdd = () => {
    if (!date) {
      setFormError("Choose a date.");
      return;
    }
    if (date < todayIso()) {
      setFormError("Choose today or a later date.");
      return;
    }
    setFormError("");
    add.mutate(
      { holiday_date: date, is_recurring: recurring, reason: reason.trim() || undefined },
      {
        onSuccess: () => {
          setDate("");
          setReason("");
          setRecurring(false);
        },
        onError: (e) => setFormError(e.message),
      },
    );
  };

  return (
    <Box sx={{ mt: 4 }} component="section" aria-labelledby="holidays-heading">
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Divider sx={{ flexGrow: 1 }} />
        <Typography
          id="holidays-heading"
          variant="caption"
          sx={{ px: 2, color: "text.secondary", fontWeight: 500, letterSpacing: "0.5px" }}
        >
          HOLIDAYS
        </Typography>
        <Divider sx={{ flexGrow: 1 }} />
      </Box>

      <Box
        sx={{
          bgcolor: COLORS.BACKGROUND.PRIMARY_LIGHT,
          borderRadius: "12px",
          p: 2,
          boxShadow: COLORS.NEW_UI.CARD_SHADOW_LIGHT,
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Add the days you are closed. Customers cannot book you on these days.
        </Typography>

        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
          <TextField
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: todayIso() } }}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value.slice(0, REASON_MAX))}
            helperText={`${reason.length}/${REASON_MAX}`}
            fullWidth
          />
        </Box>
        <FormControlLabel
          control={
            <Checkbox checked={recurring} onChange={(e) => setRecurring(e.target.checked)} />
          }
          label="Every year on this date"
        />
        {formError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formError}
          </Alert>
        )}
        <Button
          variant="contained"
          onClick={handleAdd}
          disabled={add.isPending}
          sx={{ minHeight: 44, textTransform: "none" }}
        >
          {add.isPending ? "Adding…" : "Add holiday"}
        </Button>

        <Box sx={{ mt: 3 }}>
          {isLoading && <Typography variant="body2">Loading holidays…</Typography>}
          {loadError && <Alert severity="error">{loadError.message}</Alert>}
          {!isLoading && !loadError && holidays.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No upcoming holidays.
            </Typography>
          )}
          {holidays.map((h) => (
            <Box
              key={h.id}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                py: 1,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {formatDay(h.holiday_date)}
                  {h.is_recurring ? " · every year" : ""}
                </Typography>
                {h.reason && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ wordBreak: "break-word" }}
                  >
                    {h.reason}
                  </Typography>
                )}
              </Box>
              <IconButton
                aria-label={`Remove holiday on ${formatDay(h.holiday_date)}`}
                onClick={() => remove.mutate(h.id)}
                disabled={remove.isPending}
                sx={{ width: 44, height: 44 }}
              >
                <DeleteOutlineIcon />
              </IconButton>
            </Box>
          ))}
          {remove.error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {remove.error.message}
            </Alert>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default HolidaysCard;
