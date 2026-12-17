import { OtpSchema, PhoneSchema } from "@/components/pages/Login/loginSchema";

const t = (key: string) => key;

describe("phone login schemas", () => {
  const phone = PhoneSchema(t as never);
  const otp = OtpSchema(t as never);

  it.each(["9314785620", "6350127894"])("accepts %s", async (n) => {
    await expect(phone.isValid({ phone_number: n })).resolves.toBe(true);
  });

  it.each([
    "",
    "1234567890",
    "9999999999",
    "9876543210",
    "9898989898",
    "98765",
    "98765432101",
    "98765abcde",
  ])("rejects %j", async (n) => {
    await expect(phone.isValid({ phone_number: n })).resolves.toBe(false);
  });

  it("accepts only a 6-digit code", async () => {
    await expect(otp.isValid({ otp: "123456" })).resolves.toBe(true);
    await expect(otp.isValid({ otp: "12345" })).resolves.toBe(false);
    await expect(otp.isValid({ otp: "12345a" })).resolves.toBe(false);
    await expect(otp.isValid({ otp: "" })).resolves.toBe(false);
  });
});
