"use client";
import React from "react";
import { Box } from "@mui/material";
import { COLORS } from "@/constants/colors";
import { categoryIconUrl } from "@/lib/categoryIcons";
import type { SxProps, Theme } from "@mui/material";

export { DEFAULT_CATEGORY_ICON } from "@/lib/categoryIcons";

const HEX = /^#[0-9a-f]{6}$/i;

/** Serve kartsquare.com assets (category photos) from this deploy's own public/ folder, so dev and previews work. */
export const sameOrigin = (url?: string | null): string | null =>
  url?.replace(/^https?:\/\/(www\.)?kartsquare\.com(?=\/)/i, "") || null;

/** The category colour at ~15% alpha over whatever is behind it; the purple tint when there is none. */
export const categoryTint = (color?: string | null): string =>
  color && HEX.test(color) ? `${color}26` : COLORS.PURPLE_ALPHA_10;

type Size = number | { xs: number; sm?: number; md?: number };

interface CategoryIconProps {
  /** Icon name from the API, e.g. "ph:tractor-duotone" (`icon` on categories and subcategories, `icon_name` on preferences). */
  icon?: string | null;
  /** The category colour (#rrggbb): colours the icon and tints the tile. */
  color?: string | null;
  /** Rendered size of the icon itself. */
  size: Size;
  /** Size of the tinted tile around it. Leave out for an inline icon with no tile, as in chips. */
  tile?: Size;
  /** Tile corner radius, as each position already writes it. */
  radius?: number | string;
  /** Extra styles for the tile, or for the icon when there is no tile. */
  sx?: SxProps<Theme>;
}

/**
 * A category's duotone icon, optionally on a tile tinted with the category colour. The icon is
 * decorative: the category name is always shown or announced beside it.
 *
 * Drawn as a CSS mask over the self-hosted SVG (public/category-icons/ph/), filled with the category
 * colour: the SVG's transparency keeps the duotone's light layer, a page downloads only the icons it
 * shows, and no icon data or icon library ships in JavaScript.
 */
export default function CategoryIcon({ icon, color, size, tile, radius, sx }: CategoryIconProps) {
  const extra = Array.isArray(sx) ? sx : [sx];
  const mask = `url(${categoryIconUrl(icon)}) center / contain no-repeat`;
  const glyph = (
    <Box
      component="span"
      aria-hidden
      sx={[
        {
          width: size,
          height: size,
          display: "inline-block",
          flexShrink: 0,
          bgcolor: color && HEX.test(color) ? color : COLORS.PRIMARY_PURPLE,
          WebkitMask: mask,
          mask,
        },
        ...(tile ? [] : extra),
      ]}
    />
  );
  if (!tile) return glyph;
  return (
    <Box
      sx={[
        {
          width: tile,
          height: tile,
          borderRadius: radius,
          bgcolor: categoryTint(color),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        },
        ...extra,
      ]}
    >
      {glyph}
    </Box>
  );
}
