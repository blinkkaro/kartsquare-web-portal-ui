import * as yup from "yup";
import { type TranslationKey } from "@/features/i18n/TranslationContext";
type TFunction = (key: TranslationKey) => string;

export const changePasswordSchema = (t: TFunction) =>
  yup.object({
    // Only required: an older password may not meet today's rules, and the backend checks it anyway.
    currentPassword: yup.string().required(t("currentPasswordRequired")),
    password: yup
      .string()
      .trim()
      .min(8, t("passwordMin"))
      .max(100, t("valNameMax"))
      .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, t("passwordComplexity"))
      .notOneOf([yup.ref("currentPassword")], t("newPasswordNotMatch"))
      .required(t("newPasswordRequired")),
    confirmPassword: yup
      .string()
      .trim()
      .min(8, t("passwordMin"))
      .max(100, t("valNameMax"))
      .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, t("passwordComplexity"))
      .oneOf([yup.ref("password")], t("passwordMatch"))
      .required(t("confirmPasswordRequired")),
  });
