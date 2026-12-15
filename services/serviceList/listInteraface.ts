/** One row of a distance-based visiting charge (km and INR, whole numbers). */
export interface VisitingChargeTier {
  upto_km: number | null;
  charge: number;
}

export enum ServiceStatus {
  ACTIVE = "ACTIVE",
  PENDING_APPROVAL = "PENDING_APPROVAL",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  INACTIVE = "INACTIVE",
}

export enum PricingType {
  SINGLE = "single",
  CATALOG = "catalog",
  MULTIPLE = "multiple",
  NOPRICE = "noPrice",
}

export enum BookingLocationType {
  AT_CUSTOMER = "at_customer",
  AT_PROVIDER = "at_provider",
  VIRTUAL_CALL = "virtual_call",
  IN_PERSON = "in_person",
}

export interface Service {
  review_count?: number;
  service_id: string;
  provider_id: string;
  category_id: string;
  sub_category_id: string | null;
  service_name: string;
  service_desc: string | null;
  image_urls: string[];
  is_price_required: boolean;
  price: number | null;
  currency: string;
  service_at_location: BookingLocationType;
  /** Every work mode offered; null on services saved before modes existed (read service_at_location). */
  service_modes?: string[] | null;
  /** 0 = no visiting charge; null = not set. */
  visiting_charge: number | null;
  /** Distance-based charges; null = one charge for any distance. Last row upto_km is null. */
  visiting_charge_tiers?: VisitingChargeTier[] | null;
  service_provider_address_id: string | null;
  service_radius: number;
  has_service_duration: boolean;
  service_duration: number | null;
  have_slots: boolean;
  avg_service_rating: number;
  status: ServiceStatus;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  is_deleted: boolean;
  provider_phone_number: string;
  provider_whatsapp_country_code: string;
  provider_whatsapp_number: string;

  // Joined fields
  provider_name: string;
  category_name: string[];
  sub_category_name: string[] | null;
  service_provider_address: string | null;
  service_address?: {
    building_no: string;
    floor: string;
    address: string;
    landmark: string;
    pincode: string;
    city_town: string;
    state: string;
    latitude: number;
    longitude: number;
    country: string;
  };
  provider_image_url: string;
  is_following?: boolean;
  business_name: string;
  pricing_type: PricingType;
  price_catalog_url?: string[];
  price_items?: ServicePriceItem[];

  // SEO Fields
  slug?: string;
  /** /services/{city}/{slug} from the API; null without a canonical city or slug. */
  canonical_path?: string | null;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  structured_data?: unknown;
}

export interface ServiceListResponse {
  services: Service[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

export interface ServiceFilters {
  page?: number;
  limit?: number;
  category_id?: string;
  sub_category_id?: string;
  search?: string;
  status?: ServiceStatus;
  min_price?: number;
  max_price?: number;
  provider_id?: string;
  /** The user's exact point: the backend returns providers whose own
   *  service radius reaches it, nearest first. */
  latitude?: number;
  longitude?: number;
  /** Whole-city view: also include businesses located within this many km of the point. */
  within_km?: number;
  /** "card": the API omits SEO/JSON-LD fields a list card never shows (~1/3 smaller). */
  view?: "card";
  /** Scope to a city / locality by slug (the backend resolves coverage). */
  city_slug?: string;
  locality_slug?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  is_deleted: boolean;
  deleted_by?: string;
  created_at: string;
  updated_at: string;
  /** URL segment for /{city}/{category}. */
  slug?: string | null;
  /** Iconify icon name, e.g. "ph:tractor-duotone" (backend migration 009). */
  icon?: string | null;
  /** Category colour as #rrggbb (migration 006). */
  color?: string | null;
  /** Category photo URL for the large home cards (migration 006). */
  image?: string | null;
}

export interface CategoryListResponse {
  categories: Category[];
}

/** Single price item when pricing_type is "multiple" */
export interface ServicePriceItem {
  service_name: string;
  price: number;
  service_desc: string;
}

export interface ServiceCreateRequest {
  provider_id: string;
  category_id: string | string[];
  sub_category_id?: string | string[];
  service_name: string;
  service_desc: string;
  image_urls: string[];
  is_price_required: boolean;
  price?: number;
  currency: string;
  service_at_location: "at_customer" | "at_provider" | "BOTH" | "virtual_call";
  /** Every work mode offered; the API sets service_at_location to the main one. */
  service_modes?: ("at_customer" | "at_provider" | "virtual_call")[];
  visiting_charge?: number;
  visiting_charge_tiers?: VisitingChargeTier[] | null;
  service_provider_address_id: string;
  service_radius: number | null;
  has_service_duration: boolean;
  service_duration?: number;
  have_slots: boolean;
  status?: ServiceStatus;
  /** How pricing is provided: single (default), catalog file(s), or multiple items, or noPrice */
  pricing_type?: "single" | "catalog" | "multiple" | "noPrice";
  /** URLs of uploaded price catalog files (PDF/image). Single string or array when pricing_type is "catalog" */
  price_catalog_url?: string | string[];
  /** List of service/price/description when pricing_type is "multiple" */
  price_items?: ServicePriceItem[];
}
