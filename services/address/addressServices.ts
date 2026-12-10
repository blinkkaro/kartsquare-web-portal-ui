import { sanitizeData } from "@/helper/helper";
import { DELETE, GET, POST, PUT } from "../api";
import { APIENDPOINTS } from "./apiEndPoints";
import type { Address } from "./addressInterface";

class AddressServices {

  async getAddress(): Promise<Address[]> {
    try {
      const response = await GET(APIENDPOINTS.GET_ADDRESS);
      return response.data as Address[];
    } catch (error) {
      throw error;
    }
  }

  async addAddress(addressData: Partial<Address>) {
    try {
      const sanitizedData = sanitizeData(addressData);
      const response = await POST(APIENDPOINTS.ADD_ADDRESS, sanitizedData);

      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateAddress(id: string, addressData: Partial<Address>) {
    try {
      const sanitizedData = sanitizeData(addressData);
      const response = await PUT(
        APIENDPOINTS.UPDATE_ADDRESS(id),
        sanitizedData
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async deleteAddress(id: string) {
    try {
      const response = await DELETE(APIENDPOINTS.DELETE_ADDRESS(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export const addressServices = new AddressServices();
