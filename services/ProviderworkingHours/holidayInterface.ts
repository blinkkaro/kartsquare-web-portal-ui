/** A day the provider is closed. `holiday_date` is YYYY-MM-DD. */
export interface ProviderHoliday {
  id: string;
  holiday_date: string;
  is_recurring: boolean;
  reason?: string | null;
}

export interface ProviderHolidayCreate {
  holiday_date: string;
  is_recurring?: boolean;
  reason?: string;
}
