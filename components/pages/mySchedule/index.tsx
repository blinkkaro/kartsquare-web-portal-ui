"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box, Checkbox, FormControlLabel, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import Button from "@/components/common/Button";
import ErrorMessage from "@/components/common/ErrorMessage";
import CenteredLoader from "@/components/common/Loader/CenteredLoader";
import ProfileWrapper from "@/components/common/profile/profileWrapper";
import SuccessModel from "@/components/common/SuccessModel";
import { COLORS } from "@/constants/colors";
import { useTranslationContext } from "@/features/i18n/TranslationContext";
import { useSchedule } from "@/hooks/useSchedule";
import {
  DEFAULT_DAY,
  DISPLAY_WEEKDAYS,
  dayProblem,
  fromRows,
  toRows,
} from "@/lib/schedule/weeklyHours";
import type { TranslationKey } from "@/features/i18n/TranslationContext";
import type { DaySchedule } from "@/lib/schedule/weeklyHours";
import DayScheduleCard from "./components/DayScheduleCard";
import HolidaysCard from "./components/HolidaysCard";

/** Day names by API weekday (0 = Sunday). */
const DAY_KEY: Record<number, TranslationKey> = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};

/** Fields that "same time for all days" copies to every open day. */
const SHARED_FIELDS: (keyof DaySchedule)[] = [
  "startTime",
  "endTime",
  "breakStart",
  "breakEnd",
  "hasBreak",
];

function MyScheduleView() {
  const { t } = useTranslationContext();
  const { rows, isLoading, loadError, saveAll, isSaving } = useSchedule();

  const [days, setDays] = useState<Record<number, DaySchedule>>(() => fromRows(undefined));
  const [sameForAllDays, setSameForAllDays] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const loaded = useRef(false);

  // Take the saved hours once; later refetches must not overwrite what the provider is editing.
  useEffect(() => {
    if (!rows || loaded.current) return;
    loaded.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(fromRows(rows));
  }, [rows]);

  const update = <K extends keyof DaySchedule>(
    weekday: number,
    field: K,
    value: DaySchedule[K],
  ) => {
    setDays((prev) => {
      if (sameForAllDays && SHARED_FIELDS.includes(field)) {
        const next: Record<number, DaySchedule> = {};
        for (const w of DISPLAY_WEEKDAYS) next[w] = { ...(prev[w] ?? DEFAULT_DAY), [field]: value };
        return next;
      }
      return { ...prev, [weekday]: { ...(prev[weekday] ?? DEFAULT_DAY), [field]: value } };
    });
  };

  const handleSave = async () => {
    setError("");
    for (const w of DISPLAY_WEEKDAYS) {
      const problem = dayProblem(days[w] ?? DEFAULT_DAY);
      if (problem) {
        setError(`${t(DAY_KEY[w])}: ${problem}`);
        return;
      }
    }
    if (DISPLAY_WEEKDAYS.every((w) => !days[w]?.isOpen)) {
      setError("Keep at least one day open, or customers cannot book you.");
      return;
    }
    try {
      await saveAll(toRows(days));
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (isLoading) {
    return (
      <ProfileWrapper showBackButton>
        <CenteredLoader minHeight="400px" />
      </ProfileWrapper>
    );
  }

  return (
    <ProfileWrapper showBackButton>
      <Box sx={{ maxWidth: 600, mx: "auto", px: 2, pb: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 600, color: "text.primary" }}>
            {t("mySchedule")}
          </Typography>
          <Button
            variant="contained"
            onClick={handleSave}
            isLoading={isSaving}
            sx={{ minWidth: 100 }}
          >
            {t("update")}
          </Button>
        </Box>

        <FormControlLabel
          control={
            <Checkbox
              checked={sameForAllDays}
              onChange={(e) => setSameForAllDays(e.target.checked)}
              icon={<RadioButtonUncheckedIcon />}
              checkedIcon={<CheckCircleIcon sx={{ color: COLORS.PRIMARY_PURPLE }} />}
            />
          }
          label={
            <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
              {t("sameTimeForAllDays")}
            </Typography>
          }
          sx={{ mb: 3 }}
        />

        <ErrorMessage
          isVisible={!!error || !!loadError}
          error={error || loadError?.message || ""}
        />

        {DISPLAY_WEEKDAYS.map((weekday) => {
          const d = days[weekday] ?? DEFAULT_DAY;
          return (
            <DayScheduleCard
              key={weekday}
              dayKey={DAY_KEY[weekday]}
              isOpen={d.isOpen}
              onOpenToggle={() => update(weekday, "isOpen", !d.isOpen)}
              startTime={d.startTime}
              endTime={d.endTime}
              onStartTimeChange={(v) => update(weekday, "startTime", v)}
              onEndTimeChange={(v) => update(weekday, "endTime", v)}
              hasBreak={d.hasBreak}
              breakStart={d.breakStart}
              breakEnd={d.breakEnd}
              onBreakStartChange={(v) => update(weekday, "breakStart", v)}
              onBreakEndChange={(v) => update(weekday, "breakEnd", v)}
              onBreakToggle={() => update(weekday, "hasBreak", !d.hasBreak)}
            />
          );
        })}

        <HolidaysCard />
      </Box>
      <SuccessModel
        open={saved}
        onClose={() => setSaved(false)}
        title={t("scheduleUpdatedSuccessfully")}
        actionLabel={t("ok")}
        onAction={() => setSaved(false)}
      />
    </ProfileWrapper>
  );
}

export default MyScheduleView;
