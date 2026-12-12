import { GET, PUT } from "@/services/api";
import type { WorkingHourRow } from "@/lib/schedule/weeklyHours";
import { API_ENDPOINTS } from "./apiEndPoints";

interface ApiErrorShape {
  response?: { data?: { message?: string } };
  message?: string;
}

const messageOf = (error: unknown, fallback: string): string => {
  const e = error as ApiErrorShape;
  return e?.response?.data?.message || e?.message || fallback;
};

class ProviderWorkingHours {
  /** Every row, closed days included, so the screen can show a day off as closed. */
  async getWorkingHours(): Promise<WorkingHourRow[]> {
    try {
      const response = await GET<WorkingHourRow[]>(API_ENDPOINTS.GET_WORKING_HOURS, {
        include_inactive: "true",
      });
      return response.data ?? [];
    } catch (error) {
      throw new Error(messageOf(error, "Could not load your working hours."));
    }
  }

  /** Saves all seven days in one call (the server upserts one row per weekday). */
  async bulkUpdateWorkingHours(rows: WorkingHourRow[]): Promise<void> {
    try {
      await PUT(API_ENDPOINTS.UPDATE_WORKING_HOURS, { working_hours: rows });
    } catch (error) {
      throw new Error(messageOf(error, "Could not save your working hours. Please try again."));
    }
  }
}

export const providerWorkingHoursService = new ProviderWorkingHours();
