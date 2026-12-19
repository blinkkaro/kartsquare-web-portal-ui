import { GET, POST } from "../api";

export interface SubCategory {
  product_sub_category_id: string;
  product_category_id: string;
  sub_category_name: string;
  sub_category_image: string;
  sub_category_des: string;
}

export interface Category {
  product_category_id: string;
  category_name: string;
  category_image: string;
  category_des: string;
  sub_categories: SubCategory[];
}

export interface Brand {
  product_brand_id: string;
  brand_name: string;
  brand_image: string;
  brand_des: string;
}

export interface StoreHomeData {
  categories: Category[];
  brands: Brand[];
}

export interface Specification {
  name: string;
  value: string[];
}

export interface ApiProduct {
  product_id: string;
  product_name: string;
  price: string;
  product_images: string[];
  product_description: string;
  sku_number: string;
  currency: string;
  is_returnable: boolean;
  product_origin: string;
  is_available: boolean;
  specifications: Specification[] | null;
  /** Fields some endpoints add (list vs detail responses differ). */
  id?: string;
  supplier_id?: string;
  category_name?: string;
  product_category_id?: string;
  similar_products?: ApiProduct[];
  supplier?: {
    id?: string;
    store_id?: string;
    username?: string;
    whatsapp_number?: string;
    contact_phone?: string;
    business_type?: string;
    gst_in?: string;
    logo_url?: string;
    store_name: string;
    is_verified?: boolean;
    user_rating?: number;
    website_url?: string | null;
    country_code?: string | null;
    store_address?: {
      floor?: string | null;
      state?: string | null;
      address?: string | null;
      country?: string | null;
      pincode?: string | null;
      landmark?: string | null;
      city_town?: string | null;
      address_id?: string | null;
      building_no?: string | null;
      lat?: string;
      long?: string;
    };
    primary_mobile?: string;
    establishment_year?: string;
    verification_status?: string;
  };
}

export interface ProductResponse {
  products: ApiProduct[];
  total: number;
}

export interface ProductFilters {
  category_id?: string;
  sub_category_id?: string;
  brand_id?: string;
  sort?: string;
  page?: number;
  limit?: number;
  search?: string;
  /** Not supported by the backend yet; sent for when it is. */
  business_type?: string[];
  min_price?: number;
  max_price?: number;
}

export const storeService = {
  getStoreHome: async () => {
    return await GET<StoreHomeData>("/store/home", {}, false);
  },

  getProducts: async (filters: ProductFilters) => {
    return await POST<ProductResponse>("/store/products", filters, {}, false);
  },

  getProductDetails: async (productId: string) => {
    return await GET<ApiProduct>(`/store/products/${productId}`, {}, false);
  },
};
