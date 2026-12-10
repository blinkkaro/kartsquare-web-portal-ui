import * as yup from "yup";
import { type TranslationKey } from "@/features/i18n/TranslationContext";

type TFunction = (key: TranslationKey) => string;

export const EditBusinessInfoSchema = (t: TFunction) =>
  yup.object({
    business_name: yup
      .string()
      .trim()
      .max(100, t("valNameMax"))
      .required(t("businessNameRequired")),
    description: yup
      .string()
      .trim()
      .min(10, t("businessDescriptionMin"))
      .max(2000, t("valDescMax"))
      .required(t("businessDescriptionRequired")),
    address_id: yup.string().trim().required(t("businessAddressRequired")),
    category: yup.string().trim().required("Choose a category"),
    sub_category: yup
      .array()
      .of(yup.string().defined())
      .min(1, "Choose at least one sub-category")
      .required("Choose at least one sub-category"),
    business_images: yup
      .array()
      // Existing images are URLs, newly picked ones are Files.
      .of(yup.mixed<string | File>().defined())
      .required(t("businessImagesRequired"))
      .min(1, t("businessImagesRequired"))
      .max(5, t("businessImagesMax")),
  });

export type EditBusinessInfoFormData = yup.InferType<ReturnType<typeof EditBusinessInfoSchema>>;
