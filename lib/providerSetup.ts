/** Pure helpers for the one-page provider setup: handle (username) rules and working-hours presets. */

import { primaryServiceMode, SERVICE_MODES, type ServiceMode } from "@/lib/serviceLocation";

/** sessionStorage flag: set when the one-page setup finishes, cleared once the dashboard has opened. */
export const SETUP_DONE_KEY = "kq_setup_done";

export interface SetupWorkingHour {
  weekday: number; // 0 = Sunday, as the backend and the schedule screen store it
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export type HoursPresetId = "mon_sat" | "every_day" | "all_day" | "custom";

export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;
const HANDLE_PATTERN = /^[a-zA-Z0-9._]+$/;

/** Mirrors the backend list (constants/reserved-usernames.ts); the server is the authority. */
const RESERVED_HANDLES = new Set([
  "admin",
  "administrator",
  "root",
  "system",
  "support",
  "help",
  "helpdesk",
  "staff",
  "team",
  "moderator",
  "official",
  "kartsquare",
  "kart",
  "blinkkaro",
  "api",
  "www",
  "mail",
  "email",
  "login",
  "logout",
  "signup",
  "register",
  "dashboard",
  "settings",
  "account",
  "myaccount",
  "profile",
  "search",
  "store",
  "services",
  "service",
  "supplier",
  "provider",
  "customer",
  "business",
  "blog",
  "blogs",
  "about",
  "contact",
  "careers",
  "privacy",
  "terms",
  "chat",
  "map",
  "feed",
  "null",
  "undefined",
  "anonymous",
  "everyone",
  "spr",
  "sup",
  "cus",
]);

/** The same rules the backend enforces (profile.schema usernameSchema). Returns an error message or null. */
export function handleError(handle: string): string | null {
  if (handle.length < HANDLE_MIN) return `Use at least ${HANDLE_MIN} characters.`;
  if (handle.length > HANDLE_MAX) return `Use at most ${HANDLE_MAX} characters.`;
  if (!HANDLE_PATTERN.test(handle)) return "Use only letters, numbers, dots and underscores.";
  if (RESERVED_HANDLES.has(handle.toLowerCase()))
    return "This name is reserved. Please choose another.";
  return null;
}

/** A readable handle from the business name: "Sharma Electricals & Co." becomes "sharma.electricals.co". */
export function suggestHandle(businessName: string): string {
  const words = businessName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.join(".").slice(0, HANDLE_MAX).replace(/\.+$/, "");
}

const range = (days: number[], start: string, end: string): SetupWorkingHour[] =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    start_time: start,
    end_time: end,
    is_active: days.includes(weekday),
  }));

export function hoursForPreset(preset: Exclude<HoursPresetId, "custom">): SetupWorkingHour[] {
  if (preset === "mon_sat") return range([1, 2, 3, 4, 5, 6], "09:00", "19:00");
  if (preset === "every_day") return range([0, 1, 2, 3, 4, 5, 6], "09:00", "18:00");
  return range([0, 1, 2, 3, 4, 5, 6], "00:00", "23:59");
}

/** Days toggled by hand, all on one time range. */
export function customHours(days: number[], start: string, end: string): SetupWorkingHour[] {
  return range(days, start, end);
}

/** Null when the hours can be saved, otherwise what to tell the provider. */
export function hoursError(hours: SetupWorkingHour[]): string | null {
  const open = hours.filter((h) => h.is_active);
  if (open.length === 0) return "Choose at least one day you work.";
  const bad = open.find((h) => h.end_time <= h.start_time);
  if (bad) return "Closing time must be after opening time.";
  return null;
}

export type FirstServiceLocation = ServiceMode;
export type FirstServicePriceMode = "quote" | "fixed";

/** The business details the first service is built from, so nothing is typed twice. */
export interface BusinessForService {
  business_name: string;
  description: string;
  address_id: string;
  category?: string;
  sub_category?: string[] | string;
  business_images: unknown[];
}

export const SERVICE_NAME_MAX = 255;

export interface FirstServiceChoices {
  /** Starts as the business name; the provider may change it. */
  serviceName: string;
  /** Every place the provider does this work: one or more. */
  locations: FirstServiceLocation[];
  priceMode: FirstServicePriceMode;
  price: string;
  visitingCharge: string;
}

export const DEFAULT_SERVICE_RADIUS_KM = 5;

const asArray = (v: string[] | string | undefined): string[] =>
  Array.isArray(v) ? v : v ? [v] : [];
const remoteImages = (images: unknown[]): string[] =>
  images.filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u)).slice(0, 5);

/** Null when the choices can be saved, otherwise what to tell the provider. */
export function firstServiceError(
  business: BusinessForService,
  c: FirstServiceChoices,
): string | null {
  if (!c.serviceName.trim()) return "Enter a name for your service.";
  if (c.serviceName.trim().length > SERVICE_NAME_MAX)
    return `Service name must be ${SERVICE_NAME_MAX} characters or less.`;
  if (!business.category || asArray(business.sub_category).length === 0) {
    return "Your business needs a category before a service can be created.";
  }
  if (remoteImages(business.business_images).length === 0)
    return "Your business needs at least one photo.";
  if (c.priceMode === "fixed" && !(parseInt(c.price, 10) > 0))
    return "Enter a price above 0, or choose 'I'll quote on request'.";
  if (c.locations.length === 0) return "Choose where you do this work.";
  // 0 is a real answer: the provider does not charge to visit.
  if (c.locations.includes("at_customer") && !/^\d+$/.test(c.visitingCharge.trim())) {
    return "Enter your visiting charge, or 0 if you do not charge to visit.";
  }
  return null;
}

/** The create-service request: name, description, category, sub-category, photos and address all come from the business. */
export function buildFirstServiceRequest(
  providerId: string,
  business: BusinessForService,
  c: FirstServiceChoices,
) {
  const fixed = c.priceMode === "fixed";
  const modes = SERVICE_MODES.filter((m) => c.locations.includes(m));
  return {
    provider_id: providerId,
    category_id: [business.category as string],
    sub_category_id: asArray(business.sub_category),
    service_name: c.serviceName.trim() || business.business_name.trim(),
    // Accounts saved before the description was stored have none: fall back to the business name (the API needs 1+ characters).
    service_desc: business.description.trim() || business.business_name.trim(),
    image_urls: remoteImages(business.business_images),
    is_price_required: fixed,
    price: fixed ? parseInt(c.price, 10) : 0,
    currency: "INR",
    // The list, plus the main mode for clients that read only one.
    service_modes: modes,
    service_at_location: primaryServiceMode(modes),
    service_provider_address_id: business.address_id,
    // Online services have no area; the API needs a legal value (5 to 25 km), so send the default.
    service_radius: DEFAULT_SERVICE_RADIUS_KM,
    has_service_duration: false,
    have_slots: false,
    pricing_type: fixed ? ("single" as const) : ("noPrice" as const),
    ...(modes.includes("at_customer") && { visiting_charge: parseInt(c.visitingCharge, 10) }),
  };
}
