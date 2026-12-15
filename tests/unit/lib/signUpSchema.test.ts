import { SignUpSchema } from "@/components/pages/signUpPage/signUpSchema";
import { AppUserType } from "@/services/auth/auth.interface";

const t = (key: string) => key;
const base = {
  first_name: "Raja Bhai",
  last_name: "Sharma",
  email: "raja@example.com",
  role: "SERVICE_PROVIDER",
  whatsapp_number: "9000000999",
  whatsapp_country_code: "+91",
};
const schema = SignUpSchema(t as never, AppUserType.SERVICE_PROVIDER);
const ok = (password: string) =>
  schema.isValidSync({ ...base, password, confirm_password: password, terms_accepted: true });

describe("sign-up password rule matches the backend (8+, an uppercase letter, a number)", () => {
  it.each(["abc12", "abcdefg1", "ABCDEFGH", "Abcdefgh"])("refuses %s", (p) =>
    expect(ok(p)).toBe(false),
  );
  it("accepts Abcdef12", () => {
    let errors: string[] = [];
    try {
      schema.validateSync(
        { ...base, password: "Abcdef12", confirm_password: "Abcdef12", terms_accepted: true },
        { abortEarly: false },
      );
    } catch (e) {
      errors = (e as { errors: string[] }).errors;
    }
    expect(errors).toEqual([]);
  });
});
