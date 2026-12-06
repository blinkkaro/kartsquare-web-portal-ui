import ICON_NAMES from "@/data/categoryIconNames.json";

/** Shown when a category has no icon name, or one that is not in the bundled set. */
export const DEFAULT_CATEGORY_ICON = "ph:squares-four-duotone";

/**
 * The Phosphor icons the categories use are self-hosted, one SVG each, in
 * public/category-icons/ph/ (built by `npm run icons:category` from data/categoryIcons.json), so no
 * icon is ever fetched from Iconify's servers and no icon drawing ships in JavaScript. Only the names
 * are bundled (a few KB), to fall back to the default for a name we do not have.
 */
const BUNDLED: ReadonlySet<string> = new Set(ICON_NAMES as string[]);

/** Whether "ph:<name>" is in the bundled set. */
export const isBundledCategoryIcon = (icon?: string | null): boolean =>
  // A Set, not an object lookup: "ph:constructor" or "ph:__proto__" cannot match a built-in.
  Boolean(icon?.startsWith("ph:") && BUNDLED.has(icon.slice(3)));

/** The self-hosted SVG for "ph:<name>", or the default icon's. */
export const categoryIconUrl = (icon?: string | null): string => {
  const name = isBundledCategoryIcon(icon) ? icon!.slice(3) : DEFAULT_CATEGORY_ICON.slice(3);
  return `/category-icons/ph/${name}.svg`;
};
