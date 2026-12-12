"use client";
import React from "react";
import { Box, Chip, InputAdornment, TextField, Typography } from "@mui/material";
import type {
  BusinessForService,
  FirstServiceChoices as Choices,
  FirstServiceLocation,
} from "@/lib/providerSetup";

interface Props {
  business: BusinessForService;
  value: Choices;
  onChange: (next: Choices) => void;
}

const LOCATIONS: { id: FirstServiceLocation; label: string }[] = [
  { id: "at_provider", label: "At my place (onsite)" },
  { id: "at_customer", label: "At the customer's place" },
  { id: "virtual_call", label: "Online" },
];

/** Step 3's service block: shows what the service reuses from the business and asks only price and place. */
const FirstServiceChoices: React.FC<Props> = ({ business, value, onChange }) => {
  const photos = business.business_images.length;
  return (
    <Box component="section" aria-labelledby="first-service-heading">
      <Typography id="first-service-heading" variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
        Your first service
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        We made it from your business, so you don&apos;t type it again. You can change anything
        later.
      </Typography>
      <TextField
        fullWidth
        required
        label="Service name"
        value={value.serviceName}
        onChange={(e) => onChange({ ...value, serviceName: e.target.value })}
        helperText="Starts as your business name. Change it to what customers search for, like Fan repair."
        slotProps={{ htmlInput: { maxLength: 255 } }}
        sx={{ mb: 1.5 }}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Category, sub-category, description and {photos} photo{photos === 1 ? "" : "s"} are the same
        as your business.
      </Typography>

      <Typography id="work-mode-heading" sx={{ fontWeight: 600 }}>
        Where do you do this work?
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Choose all that apply.
      </Typography>
      <Box
        role="group"
        aria-labelledby="work-mode-heading"
        sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}
      >
        {LOCATIONS.map((l) => {
          const selected = value.locations.includes(l.id);
          return (
            <Chip
              key={l.id}
              label={l.label}
              color={selected ? "primary" : "default"}
              variant={selected ? "filled" : "outlined"}
              aria-pressed={selected}
              onClick={() =>
                onChange({
                  ...value,
                  locations: selected
                    ? value.locations.filter((id) => id !== l.id)
                    : [...value.locations, l.id],
                })
              }
              sx={{ minHeight: 44 }}
            />
          );
        })}
      </Box>
      {value.locations.includes("at_customer") && (
        <TextField
          fullWidth
          label="Visiting charge"
          value={value.visitingCharge}
          onChange={(e) =>
            onChange({ ...value, visitingCharge: e.target.value.replace(/\D/g, "") })
          }
          placeholder="0"
          helperText="The fee to travel to the customer. Enter 0 if you do not charge to visit. You can add distance-based charges later."
          slotProps={{
            input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
            htmlInput: { inputMode: "numeric" },
          }}
          sx={{ mb: 2 }}
        />
      )}

      <Typography sx={{ fontWeight: 600, mb: 1 }}>Price</Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1 }}>
        <Chip
          label="I'll quote on request"
          color={value.priceMode === "quote" ? "primary" : "default"}
          variant={value.priceMode === "quote" ? "filled" : "outlined"}
          onClick={() => onChange({ ...value, priceMode: "quote" })}
          sx={{ minHeight: 44 }}
        />
        <Chip
          label="Fixed price"
          color={value.priceMode === "fixed" ? "primary" : "default"}
          variant={value.priceMode === "fixed" ? "filled" : "outlined"}
          onClick={() => onChange({ ...value, priceMode: "fixed" })}
          sx={{ minHeight: 44 }}
        />
      </Box>
      {value.priceMode === "fixed" && (
        <TextField
          fullWidth
          label="Price"
          value={value.price}
          onChange={(e) => onChange({ ...value, price: e.target.value.replace(/\D/g, "") })}
          slotProps={{
            input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
            htmlInput: { inputMode: "numeric" },
          }}
        />
      )}
    </Box>
  );
};

export default FirstServiceChoices;
