import { DELETE, GET, POST } from "@/services/api";
import { API_ENDPOINTS } from "./apiEndPoints";
import type { ProviderHoliday, ProviderHolidayCreate } from "./holidayInterface";

interface ApiErrorShape {
  response?: { data?: { message?: string } };
  message?: string;
}

/** The server's own message ("Holiday already exists for date …") when there is one. */
const messageOf = (error: unknown, fallback: string): string => {
  const e = error as ApiErrorShape;
  return e?.response?.data?.message || e?.message || fallback;
};

class HolidayService {
  /** Upcoming and recurring holidays of the signed-in provider (from today on). */
  async list(fromDate: string): Promise<ProviderHoliday[]> {
    try {
      const response = await GET<ProviderHoliday[]>(API_ENDPOINTS.HOLIDAYS, {
        start_date: fromDate,
      });
      return response.data ?? [];
    } catch (error) {
      throw new Error(messageOf(error, "Could not load your holidays."));
    }
  }

  async add(data: ProviderHolidayCreate): Promise<ProviderHoliday> {
    try {
      const response = await POST<ProviderHoliday>(API_ENDPOINTS.HOLIDAYS, data);
      return response.data;
    } catch (error) {
      throw new Error(messageOf(error, "Could not add the holiday."));
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await DELETE(API_ENDPOINTS.DELETE_HOLIDAY(id));
    } catch (error) {
      throw new Error(messageOf(error, "Could not remove the holiday."));
    }
  }
}

export const holidayService = new HolidayService();
