import { buildAnswer, buildFaq, profileHeadline, type FactsInput } from "@/lib/profileFacts";

const base: FactsInput = {
  name: "Fitsquare",
  ownerName: "Ajay Khandelwal",
  city: "Jaipur",
  state: "Rajasthan",
  services: [{ name: "Personal Fitness Trainer", category: "Fitness & Sports", hasPrice: false }],
};

describe("profileFacts", () => {
  it("headline uses category and city", () => {
    expect(profileHeadline(base)).toBe("Fitness & Sports in Jaipur");
  });

  it("headline falls back without invented text", () => {
    expect(profileHeadline({ name: "X", services: [] })).toBe("Service provider on Kartsquare");
    expect(profileHeadline({ name: "X", services: [], isSupplier: true })).toBe(
      "Supplier on Kartsquare",
    );
  });

  it("answer states the business, area, owner and services", () => {
    const a = buildAnswer(base);
    expect(a).toContain(
      "Fitsquare is a fitness & sports business on Kartsquare in Jaipur, Rajasthan run by Ajay Khandelwal.",
    );
    expect(a).toContain("Services listed: Personal Fitness Trainer.");
  });

  it("answer never contains rating, verified or count claims", () => {
    expect(buildAnswer(base)).not.toMatch(/verified|trusted|rated|\d+\+/i);
  });

  it("faq only mentions price when a real price exists", () => {
    expect(buildFaq(base).some((f) => /charge/i.test(f.q))).toBe(false);
    const priced = buildFaq({ ...base, services: [{ name: "A", hasPrice: true }] });
    expect(priced.some((f) => /charge/i.test(f.q))).toBe(true);
  });

  it("faq is empty when there is too little to say", () => {
    expect(buildFaq({ name: "X", services: [] })).toEqual([]);
  });
});
