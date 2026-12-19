"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Box, Typography } from "@mui/material";
import Button from "@/components/common/Button";
import WarningModel from "@/components/common/WarningModel";
import { useAILocation } from "@/components/common/Ai/useAILocation";
import { useTranslate } from "@/hooks/useTranslate";
import { isIOSDevice, isRunningAsApp } from "@/utils/nativeApp";

/** "always" = asked for location every launch without this prompt; "never" = don't ask again. */
type SavedChoice = "always" | "never";
const CHOICE_KEY = "kartsquare_location_choice";

function readChoice(): SavedChoice | null {
  try {
    const v = localStorage.getItem(CHOICE_KEY);
    return v === "always" || v === "never" ? v : null;
  } catch {
    return null;
  }
}

function saveChoice(choice: SavedChoice) {
  try {
    localStorage.setItem(CHOICE_KEY, choice);
  } catch {
    /* storage unavailable: the prompt shows again next launch */
  }
}

async function isBlocked(): Promise<boolean> {
  try {
    const status = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
    return status?.state === "denied";
  } catch {
    return false;
  }
}

/**
 * In the app only: on launch, asks once whether to use the device's location, with the same three
 * choices the phone's own permission dialog offers. Nothing is forced: "Don't allow" keeps the
 * default city and the location chip still works.
 */
function LocationPromptDialog() {
  const { t } = useTranslate();
  const { location, locateMe, locating } = useAILocation();
  const [choice, setChoice] = useState<SavedChoice | null>(readChoice);
  const [dismissed, setDismissed] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  // Waits for the launch attempt to settle, so a phone that already allows location never sees it.
  const [settled, setSettled] = useState(false);
  const silentTried = useRef(false);
  const hasGps = location.source === "gps" && !!location.coords;

  useEffect(() => {
    if (settled || locating) return;
    const timer = window.setTimeout(() => setSettled(true), 600);
    return () => window.clearTimeout(timer);
  }, [settled, locating]);

  // "Allow location access" chosen before: ask the phone again without the prompt.
  useEffect(() => {
    if (!settled || hasGps || choice !== "always" || silentTried.current) return;
    silentTried.current = true;
    locateMe();
  }, [settled, hasGps, choice, locateMe]);

  const open = settled && !hasGps && !dismissed && choice === null;

  const allow = useCallback(
    (remember: boolean) => {
      setFailure(null);
      locateMe(
        () => {
          if (remember) {
            saveChoice("always");
            setChoice("always");
          }
          setDismissed(true);
        },
        async (denied) => {
          if (denied || (await isBlocked())) {
            setFailure(
              t(isIOSDevice() ? "location_prompt_blocked_ios" : "location_prompt_blocked_android"),
            );
          } else {
            setFailure(t("location_prompt_device_off"));
          }
        },
      );
    },
    [locateMe, t],
  );

  const deny = () => {
    saveChoice("never");
    setChoice("never");
  };

  return (
    <WarningModel
      open={open}
      onClose={() => setDismissed(true)}
      icon="/location.svg"
      title={t("location_prompt_title")}
      description={t("location_prompt_description")}
      ActionsButtons={
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
          {failure && (
            <Typography role="alert" variant="body2" sx={{ color: "text.secondary" }}>
              {failure}
            </Typography>
          )}
          <Button
            variant="contained"
            fullWidth
            disabled={locating}
            onClick={() => allow(true)}
            sx={{ borderRadius: "50px", py: 1.5 }}
          >
            {locating ? t("location_prompt_finding") : t("location_prompt_allow")}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            disabled={locating}
            onClick={() => allow(false)}
            sx={{ borderRadius: "50px", py: 1.5 }}
          >
            {t("location_prompt_once")}
          </Button>
          <Button
            variant="text"
            fullWidth
            disabled={locating}
            onClick={deny}
            sx={{ borderRadius: "50px", py: 1.5 }}
          >
            {t("location_prompt_deny")}
          </Button>
        </Box>
      }
    />
  );
}

const noSubscribe = () => () => undefined;

/** Mounts the prompt only inside the app, so browsers never start a location request from here. */
const LocationPrompt = () => {
  const inApp = useSyncExternalStore(
    noSubscribe,
    () => isRunningAsApp(),
    () => false,
  );
  return inApp ? <LocationPromptDialog /> : null;
};

export default LocationPrompt;
