/**
 * Plain-language facts about a public profile, built only from fields the API returned.
 * Used for the visible answer block, the FAQ and the structured data, so they never disagree.
 * Nothing here invents a rating, a count, a price or a "verified" claim.
 */
export interface FactService {
  name: string;
  category?: string;
  /** True when the provider published a real price (not "no price" / "on request"). */
  hasPrice?: boolean;
}

export interface FactsInput {
  /** Business name for a provider with one, else the person's name; the store name for a supplier. */
  name: string;
  /** The person behind the business, when it differs from `name`. */
  ownerName?: string;
  city?: string;
  state?: string;
  bio?: string;
  services: FactService[];
  isSupplier?: boolean;
}

export interface FaqItem {
  q: string;
  a: string;
}

function unique(values: Array<string | undefined>): string[] {
  return Array.from(new Set(values.map((v) => v?.trim()).filter((v): v is string => Boolean(v))));
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function profileCategory(input: FactsInput): string | undefined {
  return unique(input.services.map((s) => s.category))[0];
}

/** "Chandpole" style detail is free text and can be a home address, so only the city and state are used. */
export function profileArea(input: FactsInput): string | undefined {
  const parts = unique([input.city, input.state]);
  return parts.length ? parts.join(", ") : undefined;
}

/** A short line under the page title, e.g. "Fitness & Sports in Jaipur". */
export function profileHeadline(input: FactsInput): string {
  const category = profileCategory(input);
  const city = input.city?.trim();
  if (category && city) return `${category} in ${city}`;
  if (category) return category;
  if (city) return `Listed in ${city}`;
  return input.isSupplier ? "Supplier on Kartsquare" : "Service provider on Kartsquare";
}

/** The self-contained answer to "what is this business": 2 to 3 plain sentences. */
export function buildAnswer(input: FactsInput): string {
  const area = profileArea(input);
  const category = profileCategory(input);
  const names = unique(input.services.map((s) => s.name)).slice(0, 4);
  const owner =
    input.ownerName && input.ownerName !== input.name ? ` run by ${input.ownerName}` : "";

  const kind = input.isSupplier
    ? "a supplier"
    : category
      ? `a ${category.toLowerCase()} business`
      : "a service provider";
  const first = `${input.name} is ${kind} on Kartsquare${area ? ` in ${area}` : ""}${owner}.`;
  const second = names.length
    ? `${input.isSupplier ? "Products" : "Services"} listed: ${joinList(names)}.`
    : "";
  return [first, second].filter(Boolean).join(" ");
}

/** Questions a customer would ask, answered from real fields only. Fewer than two answers: no FAQ. */
export function buildFaq(input: FactsInput): FaqItem[] {
  const area = profileArea(input);
  const names = unique(input.services.map((s) => s.name));
  const items: FaqItem[] = [];

  if (names.length) {
    items.push({
      q: `What ${input.isSupplier ? "products" : "services"} does ${input.name} offer?`,
      a: `${input.name} lists ${joinList(names.slice(0, 6))} on Kartsquare.`,
    });
  }
  if (area) {
    items.push({
      q: `Where is ${input.name} located?`,
      a: `${input.name} is listed in ${area}. The exact location is on the map on this page.`,
    });
  }
  if (input.services.some((s) => s.hasPrice)) {
    items.push({
      q: `How much does ${input.name} charge?`,
      a: "Prices are shown on each listing. Where no price is shown, send an enquiry to ask for a quote.",
    });
  }
  items.push({
    q: `How do I contact ${input.name}?`,
    a: "Use the Send enquiry button on this page. Your message goes to the business.",
  });
  return items.length >= 2 ? items : [];
}
