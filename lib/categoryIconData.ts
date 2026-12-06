import CATEGORY_ICONS from "@/data/categoryIcons.json";
import { DEFAULT_CATEGORY_ICON, isBundledCategoryIcon } from "@/lib/categoryIcons";
import type { IconifyIcon } from "@iconify/react";

/**
 * The drawing of a bundled icon. For scripts and tests only: importing this pulls ~300 KB of icon data
 * into a bundle. The app draws icons from the self-hosted SVGs (`categoryIconUrl`).
 */
export const categoryIconData = (icon?: string | null): IconifyIcon => {
  const name = isBundledCategoryIcon(icon) ? icon!.slice(3) : DEFAULT_CATEGORY_ICON.slice(3);
  const icons = CATEGORY_ICONS.icons as Record<string, { body: string }>;
  return { body: icons[name].body, width: CATEGORY_ICONS.width, height: CATEGORY_ICONS.height };
};
