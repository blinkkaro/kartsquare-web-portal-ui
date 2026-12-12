import { useState, useEffect, useRef } from "react";
import { serviceListService } from "@/services/serviceList/serviceListService";
import { verifyDocumentService } from "@/services/auth/verifyDocument.service";
import { getUserId } from "@/utils/auth";
import { type ServiceDetails } from "@/services/serviceDetails/serviceDetailsInterface";
import { english } from "@/features/i18n/en";
import { checkCatalogFiles, checkImageFiles } from "@/lib/media/imageFile";
import {
  isOnlineOnly,
  primaryServiceMode,
  SERVICE_MODES,
  serviceModes,
  type ServiceMode,
} from "@/lib/serviceLocation";
import type { Subcategory } from "@/services/subcategory/subcategoryInterface";
import {
  PricingType,
  type ServiceCreateRequest,
  type VisitingChargeTier,
} from "@/services/serviceList/listInteraface";
import { useGetBusinessInfo } from "@/hooks/useBusinessInfo";

/** Matches the API: 2-3 rows, the last one covers "beyond". */
export const MAX_VISITING_CHARGE_ROWS = 3;
/** The API accepts at most 5 service images (main + 4). */
const MAX_SERVICE_IMAGES = 5;

export type VisitingChargeMode = "single" | "distance";
export interface VisitingTierRow {
  uptoKm: string;
  charge: string;
}
const EMPTY_TIER_ROWS: VisitingTierRow[] = [
  { uptoKm: "", charge: "" },
  { uptoKm: "", charge: "" },
];

const isRemoteUrl = (url: string) => /^https?:\/\//.test(url);

/** Rows -> API tiers, or null when any row is incomplete or out of order. */
export const toVisitingChargeTiers = (
  rows: VisitingTierRow[],
  serviceRadiusKm: number,
): VisitingChargeTier[] | null => {
  if (rows.length < 2) return null;
  let previous = 0;
  const tiers: VisitingChargeTier[] = [];
  for (let i = 0; i < rows.length; i++) {
    // 0 is allowed: no charge for that distance.
    if (!/^\d+$/.test(rows[i].charge.trim())) return null;
    const charge = parseInt(rows[i].charge, 10);
    if (i === rows.length - 1) {
      tiers.push({ upto_km: null, charge });
      break;
    }
    const km = parseInt(rows[i].uptoKm, 10);
    if (!(km > previous) || (serviceRadiusKm && km >= serviceRadiusKm)) return null;
    previous = km;
    tiers.push({ upto_km: km, charge });
  }
  return tiers;
};

interface UseServiceFormProps {
  open: boolean;
  editService?: ServiceDetails | null;
  onSuccess: () => void;
  onClose: () => void;
  setSubcategories: (subcategories: Subcategory[]) => void;
}

export const useServiceForm = ({
  open,
  editService,
  onSuccess,
  onClose,
  setSubcategories,
}: UseServiceFormProps) => {
  // Form state
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [subcategoryIds, setSubcategoryIds] = useState<string[]>([]);
  const [serviceName, setServiceName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState("0");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("0");
  // Every place the provider does this work (one or more).
  const [locationTypes, setLocationTypes] = useState<ServiceMode[]>(["at_provider"]);
  const [visitingCharge, setVisitingCharge] = useState("");
  const [visitingChargeMode, setVisitingChargeMode] = useState<VisitingChargeMode>("single");
  const [visitingTiers, setVisitingTiers] = useState<VisitingTierRow[]>(EMPTY_TIER_ROWS);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [serviceRadius, setServiceRadius] = useState("5");
  const [hasServiceDuration, setHasServiceDuration] = useState(false);
  const [haveSlots, setHaveSlots] = useState(false);

  // Pricing type: single (default), catalog (upload file(s)), or multiple (list of items)
  type PricingType = "single" | "catalog" | "multiple" | "noPrice";
  const [pricingType, setPricingType] = useState<PricingType>("noPrice");
  const [isPriceRequired, setIsPriceRequired] = useState(true);
  const [priceCatalogFiles, setPriceCatalogFiles] = useState<File[]>([]);
  const [existingCatalogUrls, setExistingCatalogUrls] = useState<string[]>([]);
  const [priceItems, setPriceItems] = useState<
    Array<{ name: string; price: string; description: string }>
  >([{ name: "", price: "", description: "" }]);

  // Images state
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  // Loading states
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Prefill form when editing
  useEffect(() => {
    const prefillForm = async () => {
      if (editService && open) {
        // Handle both string and array formats for backward compatibility
        const catId = editService.category_id;
        if (Array.isArray(catId)) {
          setCategoryIds(catId);
        } else if (catId) {
          setCategoryIds([catId]);
        } else {
          setCategoryIds([]);
        }
        setServiceName(editService.service_name || "");
        setDescription(editService.service_desc || "");

        const priceInCurrency = editService.price ? editService.price.toString() : "";
        setPrice(priceInCurrency);

        const totalMinutes = editService.service_duration || 0;
        const daysCalc = Math.floor(totalMinutes / (24 * 60));
        const hoursCalc = Math.floor((totalMinutes % (24 * 60)) / 60);
        const minutesCalc = totalMinutes % 60;
        setDays(daysCalc.toString());
        setHours(hoursCalc.toString());
        setMinutes(minutesCalc.toString());
        setHasServiceDuration(editService.has_service_duration || totalMinutes > 0);

        const modes = serviceModes(editService);
        if (modes.length) setLocationTypes(modes);

        // 0 is a real charge (none), so test for a value, not for truth.
        if (editService.visiting_charge != null) {
          setVisitingCharge(editService.visiting_charge.toString());
        }
        if (editService.visiting_charge_tiers?.length) {
          setVisitingChargeMode("distance");
          setVisitingTiers(
            editService.visiting_charge_tiers.map((tier) => ({
              uptoKm: tier.upto_km === null ? "" : tier.upto_km.toString(),
              charge: tier.charge.toString(),
            })),
          );
        }

        setSelectedAddressId(editService.service_provider_address_id || "");
        setServiceRadius(editService.service_radius?.toString() || "5");
        setHaveSlots(editService.have_slots || false);

        if (editService.image_urls && editService.image_urls.length > 0) {
          setMainImagePreview(editService.image_urls[0]);
          if (editService.image_urls.length > 1) {
            setImagePreviews(editService.image_urls.slice(1));
          }
          setSelectedImages([]);
          setMainImage(null);
        }

        // Subcategory ID will be set by useServiceData effect
        if (editService.sub_category_id) {
          const subCatId = editService.sub_category_id;
          if (Array.isArray(subCatId)) {
            setSubcategoryIds(subCatId);
          } else {
            setSubcategoryIds([subCatId]);
          }
        }

        if (editService.pricing_type) {
          setPricingType(editService.pricing_type);
        }

        if (editService.is_price_required !== undefined) {
          setIsPriceRequired(editService.is_price_required);
        } else {
          setIsPriceRequired(!!editService.price);
        }

        if (editService.price_catalog_url && editService.price_catalog_url.length > 0) {
          setExistingCatalogUrls(editService.price_catalog_url);
        }

        if (editService.price_items && editService.price_items.length > 0) {
          setPriceItems(
            editService.price_items.map((item) => ({
              name: item.service_name,
              price: item.price.toString(),
              description: item.service_desc,
            })),
          );
        }
      }
    };

    prefillForm();
  }, [editService, open, setSubcategories]);

  // New service: start from the business details (category, sub-categories,
  // photos) so the provider does not enter them twice. Once per opening, and
  // only into fields that are still empty; everything stays editable.
  const { data: businessInfo } = useGetBusinessInfo();
  const prefilledFromBusiness = useRef(false);
  useEffect(() => {
    if (!open) {
      prefilledFromBusiness.current = false;
      return;
    }
    if (editService || !businessInfo || prefilledFromBusiness.current) return;
    prefilledFromBusiness.current = true;

    if (businessInfo.category) {
      setCategoryIds((current) => (current.length ? current : [businessInfo.category as string]));
    }
    const businessSubs = Array.isArray(businessInfo.sub_category)
      ? businessInfo.sub_category
      : businessInfo.sub_category
        ? [businessInfo.sub_category]
        : [];
    if (businessSubs.length) {
      setSubcategoryIds((current) => (current.length ? current : (businessSubs as string[])));
    }
    const photos = (businessInfo.business_images || []).filter(
      (url): url is string => typeof url === "string" && isRemoteUrl(url),
    );
    if (photos.length) {
      setMainImagePreview((current) => current ?? photos[0]);
      setImagePreviews((current) =>
        current.length ? current : photos.slice(1, MAX_SERVICE_IMAGES),
      );
    }
  }, [open, editService, businessInfo]);

  const handleMainImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (!files || files.length === 0) return;

    const { ok, problems } = await checkImageFiles([files[0]]);
    if (problems.length > 0) {
      setError(problems.join("\n"));
      return;
    }
    setError("");
    const file = ok[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setMainImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setMainImage(file);
  };

  const handleRemoveMainImage = () => {
    setMainImage(null);
    setMainImagePreview(null);
  };

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (!files) return;

    // Each picked file is checked on its own, so one bad file does not hide the reason or block the good ones.
    const { ok: fileArray, problems } = await checkImageFiles(Array.from(files));

    if (1 + imagePreviews.length + fileArray.length > MAX_SERVICE_IMAGES) {
      setError(english.max_images_error);
      return;
    }
    setError(problems.join("\n"));
    if (fileArray.length === 0) return;

    // Read in file order so preview i always belongs to selectedImages i.
    Promise.all(
      fileArray.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          }),
      ),
    ).then((newPreviews) => setImagePreviews((current) => [...current, ...newPreviews]));

    setSelectedImages([...selectedImages, ...fileArray]);
  };

  // Previews hold already-uploaded URLs first, then data URLs of new files,
  // so a new file's index is its preview index minus the URL count.
  const handleRemoveImage = (index: number) => {
    const remoteCount = imagePreviews.filter(isRemoteUrl).length;
    if (index >= remoteCount) {
      const fileIndex = index - remoteCount;
      setSelectedImages(selectedImages.filter((_, i) => i !== fileIndex));
    }
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleCatalogFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (!files?.length) return;
    const picked = Array.from(files);
    event.target.value = "";
    // The accept attribute is only a hint (phones offer "all files"): check type and size here, before a slow upload.
    const { ok, problems } = await checkCatalogFiles(picked);
    if (ok.length) setPriceCatalogFiles((prev) => [...prev, ...ok]);

    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      if (problems.length) newErrors.catalog = problems.join("\n");
      else delete newErrors.catalog;
      return newErrors;
    });
  };

  const removeCatalogFile = (index: number) => {
    setPriceCatalogFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearPriceCatalog = () => {
    setPriceCatalogFiles([]);
    setExistingCatalogUrls([]);
  };

  const removeExistingCatalogUrl = (index: number) => {
    setExistingCatalogUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const addPriceItem = () => {
    setPriceItems((prev) => [...prev, { name: "", price: "", description: "" }]);
  };

  const removePriceItem = (index: number) => {
    if (priceItems.length <= 1) return;
    setPriceItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updatePriceItem = (
    index: number,
    field: "name" | "price" | "description",
    value: string,
  ) => {
    setPriceItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const validateForm = (): boolean => {
    const newFieldErrors: Record<string, string> = {};
    let isValid = true;

    if (categoryIds.length === 0) {
      setError(english.select_category_error);
      isValid = false;
    }
    if (subcategoryIds.length === 0) {
      setError(english.select_subcategory_error);
      isValid = false;
    }
    if (!serviceName.trim()) {
      setError(english.enter_service_name_error);
      isValid = false;
    }
    if (pricingType === PricingType.SINGLE) {
      if (isPriceRequired && (!price || parseFloat(price) <= 0)) {
        newFieldErrors.price = english.enter_valid_price_error;
        isValid = false;
      }
      if (!description.trim()) {
        setError(english.enter_description_error);
        isValid = false;
      }
    }
    if (
      pricingType === PricingType.CATALOG &&
      !priceCatalogFiles.length &&
      !existingCatalogUrls.length
    ) {
      newFieldErrors.catalog = english.price_catalog_required;
      isValid = false;
    }
    if (pricingType === PricingType.MULTIPLE) {
      const validItems = priceItems.filter(
        (item) => item.name.trim() && item.price && parseFloat(item.price) > 0,
      );
      if (validItems.length === 0) {
        newFieldErrors.multiple = english.at_least_one_price_item;
        isValid = false;
      }
    }
    if (!mainImage && !mainImagePreview) {
      setError(english.upload_image_error || "Main image is required");
      isValid = false;
    }
    if (!selectedAddressId) {
      setError(english.select_address_error);
      isValid = false;
    }
    if (locationTypes.length === 0) {
      setError(english.select_work_mode_error);
      isValid = false;
    }
    if (locationTypes.includes("at_customer")) {
      if (visitingChargeMode === "distance") {
        if (!toVisitingChargeTiers(visitingTiers, parseInt(serviceRadius))) {
          setError(english.visiting_charge_tiers_error);
          isValid = false;
        }
        // 0 is allowed (no visiting charge); only an empty or invalid value is refused.
      } else if (visitingCharge.trim() === "" || !(parseFloat(visitingCharge) >= 0)) {
        setError(english.enter_visiting_charge_error);
        isValid = false;
      }
    }

    setFieldErrors(newFieldErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    try {
      setError("");
      const orderedModes = SERVICE_MODES.filter((m) => locationTypes.includes(m));
      setFieldErrors({});
      setLoading(true);

      if (!validateForm()) {
        return;
      }

      // Upload images only if new images are selected
      let uploadedMainImageUrl = mainImagePreview || "";
      if (mainImage) {
        setUploadingImages(true);
        const [url] = await verifyDocumentService.uploadImages([mainImage]);
        uploadedMainImageUrl = url;
        setUploadingImages(false);
      }

      // Keep photos that are already uploaded (business photos, or the
      // service's own when editing) and add the newly picked files.
      let uploadedUrls: string[] = imagePreviews.filter(isRemoteUrl);
      if (selectedImages.length > 0) {
        setUploadingImages(true);
        const newUrls = await verifyDocumentService.uploadImages(selectedImages);
        uploadedUrls = [...uploadedUrls, ...newUrls];
        setUploadingImages(false);
      }

      const finalImageUrls = [uploadedMainImageUrl, ...uploadedUrls].filter((url) => url !== "");

      let priceCatalogUrls: string[] = [...existingCatalogUrls];
      if (pricingType === "catalog" && priceCatalogFiles.length > 0) {
        setUploadingImages(true);
        const newUrls = await verifyDocumentService.uploadImages(priceCatalogFiles);
        priceCatalogUrls = [...priceCatalogUrls, ...newUrls];
        setUploadingImages(false);
      }

      const totalMinutes =
        parseInt(days || "0") * 24 * 60 + parseInt(hours || "0") * 60 + parseInt(minutes || "0");

      const userId = getUserId();
      if (!userId) {
        setError(english.user_not_authenticated_error);
        return;
      }

      const validPriceItems = priceItems.filter(
        (item) => item.name.trim() && item.price && parseFloat(item.price) > 0,
      );

      const requestData: ServiceCreateRequest = {
        provider_id: userId,
        category_id: categoryIds,
        sub_category_id: subcategoryIds,
        service_name: serviceName.trim(),
        service_desc: description.trim(),
        image_urls: finalImageUrls,
        is_price_required: isPriceRequired,
        price: pricingType === "single" && isPriceRequired ? parseFloat(price) || 0 : 0,
        currency: "INR",
        // The list, plus the main mode for clients that read only one.
        service_modes: orderedModes,
        service_at_location: primaryServiceMode(orderedModes),
        service_provider_address_id: selectedAddressId,
        // An online-only service has no area; the API stores its minimum legal radius (5 km).
        service_radius: isOnlineOnly(orderedModes) ? 5 : parseInt(serviceRadius),
        has_service_duration: hasServiceDuration,
        service_duration: hasServiceDuration && totalMinutes > 0 ? totalMinutes : undefined,
        have_slots: hasServiceDuration ? haveSlots : false,
        pricing_type: pricingType,
      };

      if (pricingType === "catalog" && priceCatalogUrls.length > 0) {
        requestData.price_catalog_url = priceCatalogUrls;
      }

      if (pricingType === "multiple" && validPriceItems.length > 0) {
        requestData.price_items = validPriceItems.map((item) => ({
          service_name: item.name.trim(),
          price: parseFloat(item.price),
          service_desc: item.description.trim() || "",
        }));
      }

      if (orderedModes.includes("at_customer")) {
        if (visitingChargeMode === "distance") {
          // The API sets visiting_charge to the lowest row.
          requestData.visiting_charge_tiers = toVisitingChargeTiers(
            visitingTiers,
            parseInt(serviceRadius),
          );
        } else {
          requestData.visiting_charge = parseFloat(visitingCharge);
          // Only clear tiers that exist, so the request also works on an API
          // whose database does not have the column yet.
          if (editService?.visiting_charge_tiers?.length) {
            requestData.visiting_charge_tiers = null;
          }
        }
      }

      if (editService) {
        await serviceListService.updateService(editService.service_id, requestData);
      } else {
        await serviceListService.createService(requestData);
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      const err = error as {
        response?: { data?: { errors?: { message: string }[]; message?: string } };
      };
      console.error(editService ? "Failed to update service:" : "Failed to create service:", err);

      const errorData = err?.response?.data;
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        const formattedErrors = errorData.errors.map((e) => `• ${e.message}`).join("\n");
        setError(`Please fix the following validation errors:\n${formattedErrors}`);
      } else {
        setError(
          errorData?.message ||
            `Failed to ${editService ? "update" : "create"} service. Please try again.`,
        );
      }

      // Scroll to the top of the drawer to ensure the user sees the error
      setTimeout(() => {
        const errorElement =
          document.getElementById("add-service-drawer-scroll-container") ||
          document.querySelector(".MuiDrawer-paper");
        if (errorElement) {
          errorElement.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 50);
    } finally {
      setLoading(false);
      setUploadingImages(false);
    }
  };

  const resetForm = () => {
    setCategoryIds([]);
    setSubcategoryIds([]);
    setServiceName("");
    setPrice("");
    setDescription("");
    setDays("0");
    setHours("0");
    setMinutes("0");
    setLocationTypes(["at_provider"]);
    setVisitingCharge("");
    setVisitingChargeMode("single");
    setVisitingTiers(EMPTY_TIER_ROWS);
    setSelectedAddressId("");
    setServiceRadius("5");
    setHasServiceDuration(false);
    setHaveSlots(false);
    setPricingType("single");
    setIsPriceRequired(true);
    setPriceCatalogFiles([]);
    setPriceItems([{ name: "", price: "", description: "" }]);
    setMainImage(null);
    setMainImagePreview(null);
    setSelectedImages([]);
    setImagePreviews([]);
    setExistingCatalogUrls([]);
    setError("");
    setFieldErrors({});
  };

  return {
    // Form state
    categoryIds,
    setCategoryIds,
    subcategoryIds,
    setSubcategoryIds,
    serviceName,
    setServiceName,
    price,
    setPrice,
    description,
    setDescription,
    days,
    setDays,
    hours,
    setHours,
    minutes,
    setMinutes,
    locationTypes,
    setLocationTypes,
    visitingCharge,
    setVisitingCharge,
    visitingChargeMode,
    setVisitingChargeMode,
    visitingTiers,
    setVisitingTiers,
    selectedAddressId,
    setSelectedAddressId,
    serviceRadius,
    setServiceRadius,
    hasServiceDuration,
    setHasServiceDuration,
    haveSlots,
    setHaveSlots,
    // Pricing options
    pricingType,
    setPricingType,
    isPriceRequired,
    setIsPriceRequired,
    priceCatalogFiles,
    priceCatalogFileNames: priceCatalogFiles.map((f) => f.name),
    handleCatalogFileSelect,
    removeCatalogFile,
    clearPriceCatalog,
    existingCatalogUrls,
    removeExistingCatalogUrl,
    priceItems,
    addPriceItem,
    removePriceItem,
    updatePriceItem,
    // Images
    mainImage,
    mainImagePreview,
    handleMainImageSelect,
    handleRemoveMainImage,
    selectedImages,
    imagePreviews,
    handleImageSelect,
    handleRemoveImage,
    // Actions
    handleSubmit,
    resetForm,
    // Status
    loading,
    uploadingImages,
    error,
    setError,
    fieldErrors,
  };
};
