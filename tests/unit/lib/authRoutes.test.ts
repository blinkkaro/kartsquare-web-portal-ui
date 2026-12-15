import {
  isAccountOnlyPath,
  isBusinessOnlyPath,
  loginHref,
  safeNextPath,
} from "@/constants/authRoutes";

describe("isAccountOnlyPath", () => {
  it.each([
    "/myAccount",
    "/myAccount/profile",
    "/spr",
    "/spr/dashboard",
    "/chat",
    "/chat/abc",
    "/schedule",
    "/cus/bookings",
    "/services/ac-repair/book",
  ])("treats %s as account-only", (path) => {
    expect(isAccountOnlyPath(path)).toBe(true);
  });

  it.each([
    "/",
    "/services/ac-repair",
    "/search",
    "/myAccount/FAQ",
    "/sprinklers",
    "/chatbot",
    "/scheduler",
  ])("leaves %s public", (path) => {
    expect(isAccountOnlyPath(path)).toBe(false);
  });
});

describe("safeNextPath", () => {
  it.each(["/cus/bookings", "/myAccount/profile?tab=2", "/services/ac-repair/book"])(
    "keeps the same-site path %s",
    (path) => {
      expect(safeNextPath(path)).toBe(path);
    },
  );

  it.each([
    null,
    "",
    "https://evil.example/phish",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/login",
    "/login?next=/x",
    "/signUp",
    "/\t/evil.example",
    "/\n/evil.example",
    "/%09/evil.example".replace("%09", "\t"),
    "/\u0000/evil.example",
  ])("drops %p", (raw) => {
    expect(safeNextPath(raw)).toBeNull();
  });
});

describe("loginHref", () => {
  it("is plain /login with nothing to remember", () => {
    expect(loginHref()).toBe("/login");
  });

  it("carries a safe next and the reason", () => {
    expect(loginHref({ next: "/cus/bookings", reason: "expired" })).toBe(
      "/login?next=%2Fcus%2Fbookings&reason=expired",
    );
  });

  it("drops an unsafe next", () => {
    expect(loginHref({ next: "//evil.example" })).toBe("/login");
  });
});

describe("isBusinessOnlyPath", () => {
  it("covers provider tools", () => {
    for (const p of [
      "/dashboard",
      "/spr/bookings",
      "/spr/marketing-tools/email-marketing",
      "/myAccount/advertise",
      "/myAccount/myDocuments",
      "/myAccount/mySchedule",
      "/myAccount/myBusinessInfo",
      "/myAccount/blog",
    ]) {
      expect(isBusinessOnlyPath(p)).toBe(true);
    }
  });

  it("leaves shared and public pages alone", () => {
    for (const p of [
      "/",
      "/myAccount",
      "/myAccount/address",
      "/myAccount/myReviews",
      "/myAccount/saved",
      "/dashboards",
      "/sprout",
      "/in/raja",
    ]) {
      expect(isBusinessOnlyPath(p)).toBe(false);
    }
  });
});
