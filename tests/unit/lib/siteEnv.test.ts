import { isProductionSite } from "@/lib/seo/siteEnv";

describe("isProductionSite", () => {
  it("is true for the real hosts and when unset", () => {
    expect(isProductionSite("https://www.kartsquare.com")).toBe(true);
    expect(isProductionSite("https://kartsquare.com/")).toBe(true);
    expect(isProductionSite(undefined)).toBe(true);
  });

  it("is false for dev, previews, localhost and garbage", () => {
    expect(isProductionSite("https://dev.kartsquare.com")).toBe(false);
    expect(isProductionSite("https://kartsquare-git-x.vercel.app")).toBe(false);
    expect(isProductionSite("http://localhost:3000")).toBe(false);
    expect(isProductionSite("not a url")).toBe(false);
  });
});
