import * as yup from "yup";
import { isPlausibleIndianMobile } from "@/utils/phone";
import { TranslationKey } from "@/features/i18n/TranslationContext";

type TFunction = (key: TranslationKey) => string;

export const PhoneSchema = (t: TFunction) =>
  yup.object({
    phone_number: yup
      .string()
      .trim()
      .required(t("phoneNumberRequired"))
      .test("plausible-mobile", t("loginPhoneInvalid"), (v) => isPlausibleIndianMobile(v ?? "")),
  });

export const OtpSchema = (t: TFunction) =>
  yup.object({
    otp: yup
      .string()
      .trim()
      .required(t("otpRequired"))
      .matches(/^\d{6}$/, t("otpInvalid")),
  });

export type PhoneFormData = yup.InferType<ReturnType<typeof PhoneSchema>>;
export type OtpFormData = yup.InferType<ReturnType<typeof OtpSchema>>;
