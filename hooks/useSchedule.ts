import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { providerWorkingHoursService } from "@/services/ProviderworkingHours/workingServices";
import type { WorkingHourRow } from "@/lib/schedule/weeklyHours";

const KEY = ["workingHours"];

/** The signed-in provider's weekly hours (all rows, closed days included) and a save that can be awaited. */
export const useSchedule = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: KEY,
    queryFn: () => providerWorkingHoursService.getWorkingHours(),
  });

  const save = useMutation({
    mutationFn: (rows: WorkingHourRow[]) =>
      providerWorkingHoursService.bulkUpdateWorkingHours(rows),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });

  return {
    rows: query.data as WorkingHourRow[] | undefined,
    isLoading: query.isLoading,
    loadError: query.error,
    saveAll: save.mutateAsync,
    isSaving: save.isPending,
  };
};
