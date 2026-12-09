import {
  buildProfileJsonLd,
  publicServices,
  type PublicProfileSeoPayload,
} from "@/lib/seo/publicProfile";

const payload: PublicProfileSeoPayload = {
  variant: "provider",
  profile: {
    username: "ajaykhandelwal",
    first_name: "Ajay",
    last_name: "Khandelwal",
    business_name: "Fitsquare",
    meta_description: "Fitness training in Jaipur.",
    default_address: {
      city_town: "Jaipur",
      state: "Rajasthan",
      country: "India",
      address: "street line",
      pincode: "302003",
      latitude: 26.9,
      longitude: 75.8,
    },
  },
  data: {
    services: [
      {
        service_name: "Personal Fitness Trainer",
        slug: "personal-fitness-trainer",
        price: 0,
        pricing_type: "noPrice",
        currency: "INR",
      },
      {
        service_name: "Diet plan",
        slug: "diet-plan",
        price: 1500,
        pricing_type: "fixed",
        currency: "INR",
      },
      { service_name: "Gone", is_deleted: true },
    ],
  },
};

describe("public profile structured data", () => {
  it("puts the city in the address (the API calls it city_town)", () => {
    const ld = buildProfileJsonLd(payload, "ajaykhandelwal") as { address: Record<string, string> };
    expect(ld.address.addressLocality).toBe("Jaipur");
    expect(ld.address.addressRegion).toBe("Rajasthan");
  });

  it("does not publish the street or postcode", () => {
    const ld = buildProfileJsonLd(payload, "ajaykhandelwal") as { address: Record<string, string> };
    expect(ld.address.streetAddress).toBeUndefined();
    expect(ld.address.postalCode).toBeUndefined();
  });

  it("lists services and prices only when a real price exists", () => {
    const list = publicServices(payload.data);
    expect(list.map((s) => s.name)).toEqual(["Personal Fitness Trainer", "Diet plan"]);
    expect(list[0].price).toBeUndefined();
    expect(list[1].price).toBe(1500);
  });
});
