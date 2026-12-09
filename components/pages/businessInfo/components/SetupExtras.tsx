"use client";
import React, { useEffect, useState } from "react";
import { Box, Chip, FormControlLabel, Switch, TextField, Typography } from "@mui/material";
import { usernameValidationService } from "@/services/profile/usernameValidationService";
import {
  customHours,
  handleError,
  hoursForPreset,
  suggestHandle,
  type HoursPresetId,
  type SetupWorkingHour,
} from "@/lib/providerSetup";

export interface SetupExtrasValue {
  handle: string;
  bio: string;
  /** Show the phone number on the public page. Off unless the provider turns it on. */
  showNumber: boolean;
  hours: SetupWorkingHour[];
}

interface SetupExtrasProps {
  businessName: string;
  value: SetupExtrasValue;
  onChange: (next: SetupExtrasValue) => void;
  /** Set when the last submit was blocked by these fields, so the message sits next to them. */
  error?: string;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PRESETS: { id: HoursPresetId; label: string }[] = [
  { id: "mon_sat", label: "Mon to Sat, 9 to 7" },
  { id: "every_day", label: "Every day, 9 to 6" },
  { id: "all_day", label: "Open 24 hours" },
  { id: "custom", label: "Pick my days" },
];

/** Handle, short bio and working hours: the profile details that used to be filled in after signup. */
const SetupExtras: React.FC<SetupExtrasProps> = ({ businessName, value, onChange, error }) => {
  const [preset, setPreset] = useState<HoursPresetId>("mon_sat");
  const [handleTouched, setHandleTouched] = useState(false);
  const [availability, setAvailability] = useState<"idle" | "checking" | "free" | "taken">("idle");

  // Until the provider edits the handle, follow the business name.
  useEffect(() => {
    if (handleTouched) return;
    const suggestion = suggestHandle(businessName);
    if (suggestion !== value.handle) onChange({ ...value, handle: suggestion });
  }, [businessName, handleTouched, value, onChange]);

  const rulesError = value.handle ? handleError(value.handle) : null;

  const checkAvailability = async () => {
    if (!value.handle || handleError(value.handle)) return;
    setAvailability("checking");
    const res = await usernameValidationService.validateUsername(value.handle);
    setAvailability(res?.data?.isAvailable === false || res?.status === "error" ? "taken" : "free");
  };

  const pickPreset = (id: HoursPresetId) => {
    setPreset(id);
    onChange({
      ...value,
      hours:
        id === "custom" ? customHours([1, 2, 3, 4, 5, 6], "09:00", "19:00") : hoursForPreset(id),
    });
  };

  const toggleDay = (weekday: number) => {
    const days = value.hours.filter((h) => h.is_active).map((h) => h.weekday);
    const next = days.includes(weekday) ? days.filter((d) => d !== weekday) : [...days, weekday];
    const first = value.hours.find((h) => h.is_active) ?? value.hours[0];
    onChange({ ...value, hours: customHours(next, first.start_time, first.end_time) });
  };

  const setTime = (field: "start_time" | "end_time", time: string) =>
    onChange({ ...value, hours: value.hours.map((h) => ({ ...h, [field]: time })) });

  const first = value.hours.find((h) => h.is_active) ?? value.hours[0];

  return (
    <Box sx={{ mt: 4, display: "grid", gap: 3 }}>
      <Box component="section" aria-labelledby="setup-page-heading">
        <Typography id="setup-page-heading" variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
          Your page
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          This is your public link: kartsquare.com/in/{value.handle || "your-name"}
        </Typography>
        <TextField
          fullWidth
          label="Your handle"
          value={value.handle}
          onChange={(e) => {
            setHandleTouched(true);
            setAvailability("idle");
            onChange({ ...value, handle: e.target.value.trim() });
          }}
          onBlur={checkAvailability}
          error={Boolean(rulesError) || availability === "taken"}
          helperText={
            rulesError ||
            (availability === "taken" && "That handle is taken. Try another.") ||
            (availability === "free" && "Available") ||
            (availability === "checking" && "Checking...") ||
            "Letters, numbers, dots and underscores. You can change it later."
          }
          slotProps={{ htmlInput: { maxLength: 30, autoCapitalize: "none" } }}
        />
        <TextField
          fullWidth
          multiline
          minRows={2}
          label="About you (optional)"
          value={value.bio}
          onChange={(e) => onChange({ ...value, bio: e.target.value.slice(0, 500) })}
          helperText={`${value.bio.length}/500. Shown on your public page.`}
          sx={{ mt: 2 }}
        />
        <FormControlLabel
          sx={{ mt: 1, alignItems: "flex-start" }}
          control={
            <Switch
              checked={value.showNumber}
              onChange={(e) => onChange({ ...value, showNumber: e.target.checked })}
              slotProps={{ input: { "aria-label": "Show my phone number on my page" } }}
            />
          }
          label={
            <Box>
              <Typography sx={{ fontWeight: 600 }}>Show my phone number on my page</Typography>
              <Typography variant="body2" color="text.secondary">
                Off by default. Customers can still send you a request without it.
              </Typography>
            </Box>
          }
        />
      </Box>

      <Box component="section" aria-labelledby="setup-hours-heading">
        <Typography id="setup-hours-heading" variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
          Working hours
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Customers can only request a time when you work. You can fine-tune each day later.
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {PRESETS.map((p) => (
            <Chip
              key={p.id}
              label={p.label}
              color={preset === p.id ? "primary" : "default"}
              variant={preset === p.id ? "filled" : "outlined"}
              onClick={() => pickPreset(p.id)}
              sx={{ minHeight: 44 }}
            />
          ))}
        </Box>
        {preset === "custom" && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
              {value.hours.map((h) => (
                <Chip
                  key={h.weekday}
                  label={DAY_LABELS[h.weekday]}
                  color={h.is_active ? "primary" : "default"}
                  variant={h.is_active ? "filled" : "outlined"}
                  onClick={() => toggleDay(h.weekday)}
                  sx={{ minHeight: 44, minWidth: 56 }}
                />
              ))}
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                type="time"
                label="Opens"
                value={first.start_time}
                onChange={(e) => setTime("start_time", e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                type="time"
                label="Closes"
                value={first.end_time}
                onChange={(e) => setTime("end_time", e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>
          </Box>
        )}
        {error && (
          <Typography role="alert" color="error" variant="body2" sx={{ mt: 1.5 }}>
            {error}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default SetupExtras;
