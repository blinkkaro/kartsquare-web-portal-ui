import {
  defaultBookingPlace,
  isBookingPlace,
  offersAtCustomer,
  offersAtProvider,
} from "@/lib/serviceLocation";

describe("serviceLocation", () => {
  it.each(["at_customer", "AT_CUSTOMER", "BOTH", "both"])(
    "%s can be done at the customer's",
    (v) => {
      expect(offersAtCustomer(v)).toBe(true);
    },
  );

  it.each(["at_provider", "AT_PROVIDER", "BOTH"])("%s can be done at the provider's", (v) => {
    expect(offersAtProvider(v)).toBe(true);
  });

  it("keeps the two places apart", () => {
    expect(offersAtCustomer("at_provider")).toBe(false);
    expect(offersAtProvider("AT_CUSTOMER")).toBe(false);
  });

  it("offers neither for a virtual call or a missing value", () => {
    for (const v of ["virtual_call", "", null, undefined]) {
      expect(offersAtCustomer(v)).toBe(false);
      expect(offersAtProvider(v)).toBe(false);
    }
  });

  it("starts the form on the only place offered, in either case", () => {
    expect(defaultBookingPlace("AT_CUSTOMER")).toBe("at_customer");
    expect(defaultBookingPlace("at_provider")).toBe("at_provider");
  });

  it("starts on the first place offered when there are several, and leaves the default when none", () => {
    expect(defaultBookingPlace("BOTH")).toBe("at_customer");
    expect(defaultBookingPlace(["virtual_call", "at_provider"])).toBe("at_provider");
    expect(defaultBookingPlace(undefined)).toBeUndefined();
  });

  it("accepts only real places from a radio button", () => {
    expect(isBookingPlace("at_customer")).toBe(true);
    expect(isBookingPlace("at_provider")).toBe(true);
    expect(isBookingPlace("BOTH")).toBe(false);
  });
});

describe("online-only services", () => {
  it("start on a virtual request, with no address", () => {
    const { defaultBookingPlace, isBookingPlace } = jest.requireActual("@/lib/serviceLocation");
    expect(defaultBookingPlace("virtual_call")).toBe("virtual");
    expect(defaultBookingPlace("VIRTUAL")).toBe("virtual");
    expect(isBookingPlace("virtual")).toBe(true);
  });
});

describe("several work modes", () => {
  const { serviceModes, primaryServiceMode, offersOnline, isOnlineOnly, offersAtCustomer } =
    jest.requireActual("@/lib/serviceLocation");

  it("reads the list, in the stored order", () => {
    expect(
      serviceModes({
        service_modes: ["virtual_call", "at_customer"],
        service_at_location: "at_customer",
      }),
    ).toEqual(["at_customer", "virtual_call"]);
  });

  it("falls back to the single mode of an older service", () => {
    expect(serviceModes({ service_modes: null, service_at_location: "AT_PROVIDER" })).toEqual([
      "at_provider",
    ]);
  });

  it("names the main mode the way the API does", () => {
    expect(primaryServiceMode(["at_provider", "virtual_call"])).toBe("at_provider");
    expect(primaryServiceMode(["virtual_call"])).toBe("virtual_call");
  });

  it("tells online-only apart from online among others", () => {
    expect(offersOnline(["at_customer", "virtual_call"])).toBe(true);
    expect(isOnlineOnly(["at_customer", "virtual_call"])).toBe(false);
    expect(isOnlineOnly(["virtual_call"])).toBe(true);
    expect(offersAtCustomer(["at_customer", "virtual_call"])).toBe(true);
  });
});
