/**
 * Category icons are drawn from data/categoryIcons.json, bundled into the frontend,
 * so the app never fetches an icon from Iconify's servers.
 *
 * __tests__/fixtures/category-icon-names.json is every icon name the database held on
 * 2026-11-10 (categories, sub_categories, product_categories, product_sub_categories,
 * user_preferences). When categories get new icons, add their names there and run
 * `npm run icons:category -- <names>`.
 */
import fs from "fs";
import path from "path";
import { categoryIconData } from "@/lib/categoryIconData";
import { categoryIconUrl, DEFAULT_CATEGORY_ICON, isBundledCategoryIcon } from "@/lib/categoryIcons";
import ICON_NAMES from "@/data/categoryIconNames.json";
import BUNDLE from "@/data/categoryIcons.json";
import DB_ICON_NAMES from "../fixtures/category-icon-names.json";

const root = path.join(__dirname, "..", "..");
const bodyOf = (name: string) =>
  (BUNDLE.icons as Record<string, { body: string }>)[name.slice(3)].body;

describe("bundled category icons", () => {
  it("has a drawing for every icon name the database uses", () => {
    const missing = (DB_ICON_NAMES as string[]).filter((n) => !isBundledCategoryIcon(n));
    expect(missing).toEqual([]);
  });

  it("includes the default icon", () => {
    expect(isBundledCategoryIcon(DEFAULT_CATEGORY_ICON)).toBe(true);
  });

  it("returns the icon's own drawing, sized 256×256", () => {
    const data = categoryIconData("ph:tractor-duotone");
    expect(data).toEqual({ body: bodyOf("ph:tractor-duotone"), width: 256, height: 256 });
    expect(data.body).toMatch(/<path /);
  });

  it.each([
    ["no icon", null],
    ["an empty value", ""],
    ["a name that is not bundled", "ph:rocket-launch-duotone-nope"],
    ["another icon set", "mdi:tractor"],
    ["an old SVG file URL", "https://kartsquare.com/category-icons/service/automotive.svg"],
    ["a built-in object property name", "ph:constructor"],
    ["a prototype key", "ph:__proto__"],
  ])("falls back to the default icon for %s", (_what, value) => {
    expect(categoryIconData(value).body).toBe(bodyOf(DEFAULT_CATEGORY_ICON));
    expect(categoryIconUrl(value)).toBe("/category-icons/ph/squares-four-duotone.svg");
  });

  it("serves each icon from its own self-hosted SVG", () => {
    expect(categoryIconUrl("ph:tractor-duotone")).toBe("/category-icons/ph/tractor-duotone.svg");
  });

  it("has a self-hosted SVG with the same drawing for every bundled icon, and the same name list", () => {
    const names = Object.keys(BUNDLE.icons).sort();
    expect(ICON_NAMES).toEqual(names);
    for (const name of names) {
      const svg = fs.readFileSync(
        path.join(root, "public", "category-icons", "ph", `${name}.svg`),
        "utf8",
      );
      const drawing = bodyOf(`ph:${name}`).replace(/currentColor/g, "#000");
      expect({ name, ok: svg.includes(drawing) && svg.startsWith("<svg") }).toEqual({
        name,
        ok: true,
      });
    }
  });

  it("every bundled drawing is complete (no aliases left to resolve)", () => {
    for (const [name, icon] of Object.entries(
      BUNDLE.icons as Record<string, { body?: string; parent?: string }>,
    )) {
      expect({
        name,
        ok: typeof icon.body === "string" && icon.body.includes("<path") && !icon.parent,
      }).toEqual({ name, ok: true });
    }
  });

  it("stays small: under 400 KB on disk", () => {
    const size = fs.statSync(path.join(root, "data", "categoryIcons.json")).size;
    expect(size).toBeLessThan(400 * 1024);
  });

  it("CategoryIcon draws the self-hosted SVG and ships no icon data or icon library", () => {
    const src = fs.readFileSync(
      path.join(root, "components", "common", "CategoryIcon.tsx"),
      "utf8",
    );
    expect(src).toMatch(/categoryIconUrl\(icon\)/);
    expect(src).not.toMatch(/@iconify\/react|from "@\/data\/categoryIcons\.json"|categoryIconData/);
    const lib = fs.readFileSync(path.join(root, "lib", "categoryIcons.ts"), "utf8");
    // Only the small name list is imported, never the drawings.
    expect(lib).not.toMatch(/from "@\/data\/categoryIcons\.json"/);
  });
});
