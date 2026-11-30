import { changePasswordSchema } from "@/components/pages/myAccount/components/changePasswordSchema";

const schema = changePasswordSchema((key) => key);
const valid = { currentPassword: "old", password: "NewPass123", confirmPassword: "NewPass123" };

describe("changePasswordSchema", () => {
  it("accepts any current password (an older one may not meet today's rules)", async () => {
    await expect(schema.validate(valid)).resolves.toBeTruthy();
  });

  it("still requires the current password", async () => {
    await expect(schema.validate({ ...valid, currentPassword: "" })).rejects.toThrow(
      "currentPasswordRequired",
    );
  });

  it("holds the new password to the rules the backend enforces", async () => {
    await expect(
      schema.validate({ ...valid, password: "weakpass", confirmPassword: "weakpass" }),
    ).rejects.toThrow("passwordComplexity");
  });

  it("requires the confirmation to match", async () => {
    await expect(schema.validate({ ...valid, confirmPassword: "NewPass124" })).rejects.toThrow(
      "passwordMatch",
    );
  });
});
