import * as yup from "yup";
import { TranslationKey } from "@/features/i18n/TranslationContext";

type TFunction = (key: TranslationKey) => string;

/** An Indian mobile number: 10 digits starting 6-9 (what the SMS provider delivers to). */
export const INDIAN_MOBILE = /^[6-9]\d{9}$/;

export const PhoneSchema = (t: TFunction) =>
  yup.object({
    phone_number: yup
      .string()
      .trim()
      .required(t("phoneNumberRequired"))
      .matches(INDIAN_MOBILE, t("loginPhoneInvalid")),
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
