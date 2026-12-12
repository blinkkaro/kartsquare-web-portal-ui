import {
  customHours,
  handleError,
  hoursError,
  hoursForPreset,
  suggestHandle,
} from "@/lib/providerSetup";

describe("suggestHandle", () => {
  it("makes a clean handle from a business name", () => {
    expect(suggestHandle("Sharma Electricals & Co.")).toBe("sharma.electricals.co");
    expect(suggestHandle("  Café  Raj!! ")).toBe("cafe.raj");
  });
  it("never exceeds the limit or ends with a dot", () => {
    const h = suggestHandle("a ".repeat(40));
    expect(h.length).toBeLessThanOrEqual(30);
    expect(h.endsWith(".")).toBe(false);
  });
  it("is empty when the name has no usable characters", () => {
    expect(suggestHandle("***")).toBe("");
  });
});

describe("handleError", () => {
  it("accepts valid handles", () => {
    expect(handleError("sharma.electricals")).toBeNull();
    expect(handleError("a_b")).toBeNull();
  });
  it("rejects short, long and invalid ones", () => {
    expect(handleError("ab")).toMatch(/at least 3/);
    expect(handleError("x".repeat(31))).toMatch(/at most 30/);
    expect(handleError("has space")).toMatch(/letters, numbers/);
    expect(handleError("bad-dash")).toMatch(/letters, numbers/);
    expect(handleError("Admin")).toMatch(/reserved/);
  });
});

describe("hours", () => {
  it("presets cover the right days", () => {
    const monSat = hoursForPreset("mon_sat");
    expect(monSat.filter((h) => h.is_active).map((h) => h.weekday)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(hoursForPreset("all_day").every((h) => h.is_active && h.start_time === "00:00")).toBe(
      true,
    );
    expect(monSat).toHaveLength(7);
  });
  it("blocks all-closed and inverted hours", () => {
    expect(hoursError(customHours([], "09:00", "18:00"))).toMatch(/at least one day/);
    expect(hoursError(customHours([1], "18:00", "09:00"))).toMatch(/after opening/);
    expect(hoursError(hoursForPreset("mon_sat"))).toBeNull();
  });
});

import {
  buildFirstServiceRequest,
  firstServiceError,
  type BusinessForService,
} from "@/lib/providerSetup";

const business: BusinessForService = {
  business_name: " Sharma Electricals ",
  description: "Wiring and fan repair in Jaipur.",
  address_id: "addr-1",
  category: "cat-1",
  sub_category: ["sub-1", "sub-2"],
  business_images: ["https://x/a.jpg", "https://x/b.jpg"],
};
const quote = {
  serviceName: " Sharma Electricals ",
  locations: ["at_provider" as const],
  priceMode: "quote" as const,
  price: "",
  visitingCharge: "",
};

describe("first service from the business", () => {
  it("reuses name, description, category, sub-categories, photos and address", () => {
    const r = buildFirstServiceRequest("u1", business, quote);
    expect(r.service_name).toBe("Sharma Electricals");
    expect(
      buildFirstServiceRequest("u1", business, { ...quote, serviceName: "Fan repair" })
        .service_name,
    ).toBe("Fan repair");
    expect(r.service_desc).toBe(business.description);
    expect(r.category_id).toEqual(["cat-1"]);
    expect(r.sub_category_id).toEqual(["sub-1", "sub-2"]);
    expect(r.image_urls).toEqual(["https://x/a.jpg", "https://x/b.jpg"]);
    expect(r.service_provider_address_id).toBe("addr-1");
    expect(r.pricing_type).toBe("noPrice");
    expect(r.is_price_required).toBe(false);
  });
  it("fixed price and visiting charge are sent as whole numbers", () => {
    const r = buildFirstServiceRequest("u1", business, {
      serviceName: "Fan repair",
      locations: ["at_customer"],
      priceMode: "fixed",
      price: "499",
      visitingCharge: "100",
    });
    expect(r).toMatchObject({
      price: 499,
      is_price_required: true,
      pricing_type: "single",
      visiting_charge: 100,
      service_radius: 5,
    });
  });
  it("online services have no radius or visiting charge", () => {
    const r = buildFirstServiceRequest("u1", business, { ...quote, locations: ["virtual_call"] });
    expect(r.service_radius).toBe(5);
    expect("visiting_charge" in r).toBe(false);
  });
  it("accepts a single sub-category string and ignores non-URL images", () => {
    const r = buildFirstServiceRequest(
      "u1",
      { ...business, sub_category: "only", business_images: ["blob:x", "https://x/c.jpg"] },
      quote,
    );
    expect(r.sub_category_id).toEqual(["only"]);
    expect(r.image_urls).toEqual(["https://x/c.jpg"]);
  });
  it("blocks missing price, visiting charge, category and photos", () => {
    expect(firstServiceError(business, quote)).toBeNull();
    expect(firstServiceError(business, { ...quote, priceMode: "fixed", price: "0" })).toMatch(
      /price/i,
    );
    expect(firstServiceError(business, { ...quote, locations: ["at_customer"] })).toMatch(
      /visiting charge/i,
    );
    expect(firstServiceError(business, { ...quote, locations: [] })).toMatch(/where/i);
    expect(firstServiceError({ ...business, category: undefined }, quote)).toMatch(/category/);
    expect(firstServiceError({ ...business, business_images: [] }, quote)).toMatch(/photo/);
    expect(firstServiceError(business, { ...quote, serviceName: "  " })).toMatch(/name/);
  });

  it("a visiting charge of 0 is accepted and sent as 0", () => {
    const c = { ...quote, locations: ["at_customer" as const], visitingCharge: "0" };
    expect(firstServiceError(business, c)).toBeNull();
    expect(buildFirstServiceRequest("u1", business, c).visiting_charge).toBe(0);
  });
  it("several work modes are sent as a list, with the main mode", () => {
    const r = buildFirstServiceRequest("u1", business, {
      ...quote,
      locations: ["virtual_call", "at_provider", "at_customer"],
      visitingCharge: "50",
    });
    expect(r.service_modes).toEqual(["at_customer", "at_provider", "virtual_call"]);
    expect(r.service_at_location).toBe("at_customer");
    expect(r.visiting_charge).toBe(50);
  });

  it("uses the business name as the description when an older account has none", () => {
    const req = buildFirstServiceRequest("p1", { ...business, description: "" }, quote);
    expect(req.service_desc).toBe("Sharma Electricals");
  });
});
