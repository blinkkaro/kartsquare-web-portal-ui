import { createTheme } from "@mui/material/styles";
import { COLORS } from "@/constants/colors";
import type { ThemeOptions } from "@mui/material/styles";

/**
 * Native-feeling press: a tapped control shrinks slightly while the finger is down. 0.96 is what most of the
 * site's hand-written `:active` rules already use; 150 ms ease-out is the micro-motion timing in docs/03.
 * Under reduced motion the press shows no movement (MUI's ripple still marks it).
 */
const MUI_STANDARD_EASING = "250ms cubic-bezier(0.4, 0, 0.2, 1)";
const pressFeedback = {
  // MUI's own colour/shadow transitions are kept in the list; setting `transition` replaces them.
  transition: [
    "transform 150ms ease-out",
    `background-color ${MUI_STANDARD_EASING}`,
    `box-shadow ${MUI_STANDARD_EASING}`,
    `border-color ${MUI_STANDARD_EASING}`,
    `color ${MUI_STANDARD_EASING}`,
  ].join(", "),
  "&:active": { transform: "scale(0.96)" },
  "&.Mui-disabled": { transform: "none" },
  "@media (prefers-reduced-motion: reduce)": { "&:active": { transform: "none" } },
} as const;

const getDesignTokens = (mode: "light" | "dark"): ThemeOptions => ({
  palette: {
    mode,
    primary: {
      main: COLORS.PRIMARY_PURPLE,
      dark: COLORS.PURPLE_HOVER,
    },
    secondary: {
      main: "#00B2FF", // --color-secondary
    },
    background: {
      default: mode === "light" ? COLORS.BACKGROUND.PRIMARY_LIGHT : COLORS.BACKGROUND.PRIMARY_DARK,
      paper: mode === "light" ? COLORS.BACKGROUND.PAPER_LIGHT : COLORS.BACKGROUND.PAPER_DARK,
    },
    text: {
      primary: mode === "light" ? COLORS.TEXT.PRIMARY_LIGHT : COLORS.TEXT.PRIMARY_DARK,
      secondary: mode === "light" ? COLORS.TEXT.SECONDARY_LIGHT : COLORS.TEXT.SECONDARY_DARK,
    },
    divider: mode === "light" ? COLORS.BORDER.DEFAULT_LIGHT : COLORS.BORDER.DEFAULT_DARK,
    success: {
      main: COLORS.SUCCESS_GREEN,
    },
  },
  typography: {
    fontFamily: [
      "var(--font-jakarta)",
      "var(--font-mukta)",
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      '"Helvetica Neue"',
      "Arial",
      "sans-serif",
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(","),
    // Fluid scale via clamp() — one definition per level, no per-page overrides needed.
    // Tiers: h1 hero > h2 page title > h3 section title > h4 subsection/card group title
    // > h5 card title > h6 small label heading > subtitle > body > caption.
    h1: {
      fontSize: "clamp(2.25rem, 1.6rem + 2.6vw, 4rem)",
      fontWeight: 700,
      lineHeight: 1.15,
    },
    h2: {
      fontSize: "clamp(1.875rem, 1.45rem + 1.8vw, 3rem)",
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h3: {
      fontSize: "clamp(1.625rem, 1.35rem + 1.2vw, 2.375rem)",
      fontWeight: 600,
      lineHeight: 1.25,
    },
    h4: {
      fontSize: "clamp(1.375rem, 1.2rem + 0.8vw, 1.875rem)",
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h5: {
      fontSize: "clamp(1.125rem, 1.03rem + 0.4vw, 1.375rem)",
      fontWeight: 600,
      lineHeight: 1.35,
    },
    h6: {
      fontSize: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)",
      fontWeight: 600,
      lineHeight: 1.4,
    },
    subtitle1: {
      fontSize: "1rem",
      fontWeight: 500,
      lineHeight: 1.5,
    },
    subtitle2: {
      fontSize: "0.875rem",
      fontWeight: 600,
      lineHeight: 1.45,
    },
    body1: {
      fontSize: "1rem",
      fontWeight: 400,
      lineHeight: 1.6,
    },
    body2: {
      fontSize: "0.875rem",
      fontWeight: 400,
      lineHeight: 1.55,
    },
    button: {
      fontSize: "0.875rem",
      fontWeight: 600,
      textTransform: "none",
    },
    caption: {
      fontSize: "0.75rem",
      fontWeight: 400,
      lineHeight: 1.5,
    },
  },
  components: {
    // One button: the same pill and type as the shared Button (components/common/Button), in three heights.
    // 36 for dense rows, 44 for everything you tap (the touch minimum), 48 for a hero action.
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: "30px",
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.875rem",
          ...pressFeedback,
        },
        sizeSmall: { minHeight: 36, paddingInline: 16 },
        sizeMedium: { minHeight: 44, paddingInline: 20 },
        sizeLarge: { minHeight: 48, paddingInline: 24, fontSize: "1rem" },
      },
    },
    // One text field: compact (40px) by default, a 10px radius and the body2 size, matching the shared Input
    // (components/common/Input). Pass size="medium" only where a form needs a taller field.
    MuiIconButton: { styleOverrides: { root: pressFeedback } },
    MuiListItemButton: { styleOverrides: { root: pressFeedback } },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiFormControl: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: "10px", fontSize: "0.875rem" },
      },
    },
  },
});

export const createCustomTheme = (mode: "light" | "dark") => createTheme(getDesignTokens(mode));
