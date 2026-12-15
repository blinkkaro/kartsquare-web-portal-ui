"use client";
import React from "react";
import { Box, Typography, useTheme } from "@mui/material";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import GpsFixedRoundedIcon from "@mui/icons-material/GpsFixedRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import type { VisitingChargeTier } from "@/services/serviceList/listInteraface";
import { type ServiceMode } from "@/lib/serviceLocation";
import { COLORS } from "../../../../constants/colors";

/** "₹150–₹250" across distance rows; one value when every row costs the same. */
const formatChargeRange = (symbol: string, charges: number[]) => {
  const low = Math.min(...charges);
  const high = Math.max(...charges);
  if (high === 0) return "No charge";
  // Free nearby, charged further away.
  if (low === 0) return `No charge – ${symbol}${high}`;
  return low === high ? `${symbol}${low}` : `${symbol}${low}–${symbol}${high}`;
};

const MODE_LABELS: Record<ServiceMode, string> = {
  at_customer: "At your place",
  at_provider: "At shop",
  virtual_call: "Online",
};

interface StatPill {
  icon: React.ReactNode;
  label: string;
  value: string;
}

interface ServiceStatPillsProps {
  currency?: string;
  visitingCharge?: number | null;
  visitingChargeTiers?: VisitingChargeTier[] | null;
  serviceRadius?: number;
  serviceDuration?: number | null;
  hasServiceDuration?: boolean;
  /** Every work mode the service offers, in the stored order. */
  serviceModes: ServiceMode[];
}

const formatDuration = (totalMinutes: number) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
};

const ServiceStatPills = ({
  currency = "INR",
  visitingCharge,
  visitingChargeTiers,
  serviceRadius,
  serviceDuration,
  hasServiceDuration,
  serviceModes,
}: ServiceStatPillsProps) => {
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";
  const currencySymbol = currency === "INR" ? "₹" : currency;

  // "At your place · Online" when the provider works in several ways.
  const locationLabel = serviceModes.length
    ? serviceModes.map((m) => MODE_LABELS[m]).join(" · ")
    : "At shop";

  const pills: StatPill[] = [
    {
      icon: <AccountBalanceWalletRoundedIcon sx={{ fontSize: 18 }} />,
      label: "Visiting charge",
      // Only a provider who comes to the customer has a visiting charge.
      value: !serviceModes.includes("at_customer")
        ? "Not applicable"
        : visitingChargeTiers?.length
          ? formatChargeRange(
              currencySymbol,
              visitingChargeTiers.map((t) => t.charge),
            )
          : visitingCharge != null && visitingCharge > 0
            ? `${currencySymbol}${visitingCharge}`
            : visitingCharge === 0
              ? "No charge" // the provider does not charge to visit
              : "Ask provider", // not set by the provider: do not promise "Free"
    },
    {
      icon: <GpsFixedRoundedIcon sx={{ fontSize: 18 }} />,
      label: "Service radius",
      value: serviceRadius ? `${serviceRadius} km` : "—",
    },
    {
      icon: <AccessTimeRoundedIcon sx={{ fontSize: 18 }} />,
      label: "Avg. duration",
      value: hasServiceDuration && serviceDuration ? formatDuration(serviceDuration) : "Varies",
    },
    {
      icon: <PlaceRoundedIcon sx={{ fontSize: 18 }} />,
      label: "Service at",
      value: locationLabel,
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
        gap: 1.5,
      }}
    >
      {pills.map((pill) => (
        <Box
          key={pill.label}
          sx={{
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: dark ? COLORS.NEW_UI.CARD_BORDER_DARK : COLORS.NEW_UI.CARD_BORDER_LIGHT,
            borderRadius: "16px",
            boxShadow: dark ? COLORS.NEW_UI.CARD_SHADOW_DARK : COLORS.NEW_UI.CARD_SHADOW_LIGHT,
            p: 2,
            display: "flex",
            flexDirection: "column",
            gap: 0.75,
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: dark ? COLORS.NEW_UI.CHIP_BG_DARK : COLORS.PURPLE_ALPHA_10,
              color: dark ? COLORS.NEW_UI.ACCENT_TEXT_DARK : COLORS.PRIMARY_PURPLE,
            }}
          >
            {pill.icon}
          </Box>
          <Typography sx={{ fontSize: "0.76rem", fontWeight: 500, color: "text.secondary" }}>
            {pill.label}
          </Typography>
          <Typography
            sx={{ fontSize: "1rem", fontWeight: 700, color: "text.primary", lineHeight: 1.2 }}
          >
            {pill.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

export default ServiceStatPills;
