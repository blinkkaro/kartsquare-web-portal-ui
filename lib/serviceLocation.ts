/**
 * Where a service can be delivered. A service may offer several work modes: `service_modes`
 * (["at_customer", "at_provider", "virtual_call"], any combination). Services saved before that
 * have only `service_at_location`, which arrives in either case ("at_customer" or "AT_CUSTOMER"),
 * and "BOTH" means both places. These helpers read all of that once, so pages do not each compare
 * every spelling.
 */
export type BookingPlace = "at_customer" | "at_provider" | "virtual";
export type ServiceMode = "at_customer" | "at_provider" | "virtual_call";

/** Every work mode, in the order the API stores them (the first one offered is the service's main mode). */
export const SERVICE_MODES: readonly ServiceMode[] = ["at_customer", "at_provider", "virtual_call"];

/** A single stored value, or a list of modes. */
export type ServiceModeSource = string | readonly string[] | null | undefined;

const modesOfValue = (value: string): ServiceMode[] => {
  const v = value.trim().toLowerCase();
  if (v === "both") return ["at_customer", "at_provider"];
  if (v === "virtual" || v === "virtual_call") return ["virtual_call"];
  if (v === "at_customer" || v === "at_provider") return [v];
  return [];
};

/** The modes a value names, each once, in the stored order. */
export function toServiceModes(source: ServiceModeSource): ServiceMode[] {
  const values = typeof source === "string" ? [source] : (source ?? []);
  const found = new Set(values.flatMap(modesOfValue));
  return SERVICE_MODES.filter((m) => found.has(m));
}

/** A service's modes: its list, or its single mode when it was saved before lists existed. */
export function serviceModes(service: {
  service_modes?: readonly string[] | null;
  service_at_location?: string | null;
}): ServiceMode[] {
  const list = toServiceModes(service.service_modes);
  return list.length ? list : toServiceModes(service.service_at_location);
}

/** The main mode stored in `service_at_location` for clients that read only one. */
export function primaryServiceMode(modes: readonly ServiceMode[]): ServiceMode {
  return SERVICE_MODES.find((m) => modes.includes(m)) ?? "at_customer";
}

/** The customer can book the provider to come to them. */
export function offersAtCustomer(source: ServiceModeSource): boolean {
  return toServiceModes(source).includes("at_customer");
}

/** The customer can go to the provider's place. */
export function offersAtProvider(source: ServiceModeSource): boolean {
  return toServiceModes(source).includes("at_provider");
}

/** The work can be done online. */
export function offersOnline(source: ServiceModeSource): boolean {
  return toServiceModes(source).includes("virtual_call");
}

/** The only mode offered is online: no place, no area. */
export function isOnlineOnly(source: ServiceModeSource): boolean {
  const modes = toServiceModes(source);
  return modes.length === 1 && modes[0] === "virtual_call";
}

/**
 * The place a booking form should start on: the first one offered (the customer's place, then the
 * provider's, then online), or undefined when nothing is known, so the form keeps its own default.
 */
export function defaultBookingPlace(source: ServiceModeSource): BookingPlace | undefined {
  const first = toServiceModes(source)[0];
  if (!first) return undefined;
  // An online request has no place to go: it is "virtual" and carries no address.
  return first === "virtual_call" ? "virtual" : first;
}

/** Narrows a radio button's string value to a booking place. */
export function isBookingPlace(value: string): value is BookingPlace {
  return value === "at_customer" || value === "at_provider" || value === "virtual";
}
