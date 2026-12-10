import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { holidayService } from "@/services/ProviderworkingHours/holidayService";
import type { ProviderHolidayCreate } from "@/services/ProviderworkingHours/holidayInterface";

/** Today as YYYY-MM-DD in the visitor's own time zone. */
export const todayIso = (now: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const KEY = ["providerHolidays"];

export const useHolidays = () => {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: KEY });

  const query = useQuery({
    queryKey: KEY,
    queryFn: () => holidayService.list(todayIso()),
  });

  const add = useMutation({
    mutationFn: (data: ProviderHolidayCreate) => holidayService.add(data),
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: string) => holidayService.remove(id),
    onSuccess: refresh,
  });

  return {
    holidays: query.data ?? [],
    isLoading: query.isLoading,
    loadError: query.error,
    add,
    remove,
  };
};
