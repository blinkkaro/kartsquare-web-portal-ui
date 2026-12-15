import { DELETE, GET, PUT } from "../api";
import { verifyDocumentService } from "../auth/verifyDocument.service";
import { APIENDPOINTS } from "./apiEndPoints";
import {
  type profileInterface,
  type providerPostsInterface,
  type providerProfileInterface,
  type providerServicesInterface,
  type ProviderProfileByUsernameResponse,
  type ISupplierProfileResponse,
} from "./profileInterface";

class ProfileService {
  async getUserProfile(): Promise<profileInterface> {
    try {
      const response = await GET<profileInterface>(APIENDPOINTS.GET_USER_PROFILE);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateUserProfile(
    first_name: string,
    last_name: string,
    bio?: string,
    /** null removes the photo; "" or undefined keeps it. */
    profile_pic?: File | string | null,
    username?: string,
    banner_image?: File | string,
  ): Promise<profileInterface> {
    try {
      let pic = "";
      if (
        profile_pic &&
        !profile_pic.toString().startsWith("https://") &&
        profile_pic instanceof File
      ) {
        pic = (await verifyDocumentService.uploadImages([profile_pic]))[0];
      } else if (profile_pic && profile_pic.toString().startsWith("https://")) {
        pic = profile_pic.toString();
      }

      let bannerUrl = "";
      if (
        banner_image &&
        !banner_image.toString().startsWith("https://") &&
        banner_image instanceof File
      ) {
        bannerUrl = (await verifyDocumentService.uploadImages([banner_image]))[0];
      } else if (banner_image && banner_image.toString().startsWith("https://")) {
        bannerUrl = banner_image.toString();
      }

      const response = await PUT<profileInterface>(APIENDPOINTS.UPDATE_USER_PROFILE, {
        first_name,
        last_name,
        bio,
        // Only send a picture when there is one: the backend rejects "" as an invalid URL, which blocked every
        // profile edit for people without a photo.
        ...(pic && { profile_pic: pic }),
        ...(profile_pic === null && { profile_pic: null }),
        ...(username && { username }),
        ...(bannerUrl && { banner_image: bannerUrl }),
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async deleteUserProfile(): Promise<void> {
    try {
      await DELETE(APIENDPOINTS.DELETE_USER_PROFILE);
      // Logic for logout is handled in the hook
    } catch (error) {
      throw error;
    }
  }

  async getProviderPosts(
    id: string,
    page?: number,
    limit?: number,
  ): Promise<providerPostsInterface> {
    try {
      const response = await GET<providerPostsInterface>(
        APIENDPOINTS.GET_PROVIDER_POSTS(id, page, limit || 10),
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getProviderServices(
    id: string,
    page?: number,
    limit?: number,
  ): Promise<providerServicesInterface> {
    try {
      const response = await GET<providerServicesInterface>(
        APIENDPOINTS.GET_PROVIDER_SERVICES(id, page, limit || 10),
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getProviderProfile(id: string): Promise<providerProfileInterface> {
    try {
      const response = await GET<providerProfileInterface>(APIENDPOINTS.GET_PROVIDER_PROFILE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getProviderProfileByUsername(username: string): Promise<ProviderProfileByUsernameResponse> {
    try {
      const response = await GET<ProviderProfileByUsernameResponse>(
        APIENDPOINTS.GET_PROVIDER_PROFILE_BY_USERNAME(username),
        {},
        false,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getSupplierProfile(username: string): Promise<ISupplierProfileResponse> {
    try {
      const response = await GET<ISupplierProfileResponse>(
        APIENDPOINTS.GET_SUPPLIER_PROFILE(username),
        {},
        false,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getUnifiedProfileByUsername(
    username: string,
  ): Promise<ProviderProfileByUsernameResponse | ISupplierProfileResponse> {
    try {
      // First try provider
      const providerData = await this.getProviderProfileByUsername(username);
      if (providerData && providerData.profile) return providerData;
      throw new Error("Provider not found");
    } catch (error) {
      // Then try supplier
      try {
        return await this.getSupplierProfile(username);
      } catch {
        throw error; // Throw the original error or a unified one
      }
    }
  }

  async getProviderReels(
    id: string,
    page?: number,
    limit?: number,
  ): Promise<providerPostsInterface> {
    try {
      const response = await GET<providerPostsInterface>(
        APIENDPOINTS.GET_PROVIDER_REELS(id, page, limit || 10),
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateShowNumber(show_number: boolean): Promise<profileInterface> {
    try {
      const response = await PUT<profileInterface>(APIENDPOINTS.UPDATE_SHOW_NUMBER, {
        show_number,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export const profileService = new ProfileService();
