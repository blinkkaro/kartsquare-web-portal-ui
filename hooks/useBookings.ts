import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingService } from "@/services/booking/bookingService";
import { bookingListingService } from "@/services/booking/bookingListing";
import { providerBookingService } from "@/services/booking/providerBookingService";

interface BookingListParams {
  status?: string;
  limit?: number;
  search?: string;
}

/**
 * Hook to fetch customer bookings with TanStack Query caching
 */
export const useCustomerBookings = (params?: BookingListParams) => {
  return useQuery({
    queryKey: ["customer-bookings", params],
    queryFn: () => bookingListingService.getUserBookings(params),
    staleTime: 1 * 60 * 1000, // 1 minute - bookings can change frequently
    gcTime: 5 * 60 * 1000, // 5 minutes cache
    refetchOnMount: true, // Refetch on mount to get latest bookings
  });
};

/**
 * Hook to fetch provider bookings with TanStack Query caching
 */
export const useProviderBookings = () => {
  return useQuery({
    queryKey: ["provider-bookings"],
    queryFn: () => providerBookingService.getProviderBookings(),
    staleTime: 1 * 60 * 1000, // 1 minute - bookings can change frequently
    gcTime: 5 * 60 * 1000, // 5 minutes cache
    refetchOnMount: true, // Refetch on mount to get latest bookings
  });
};

export interface UpdateBookingStatusVars {
  bookingId: string;
  status: string;
  /** The customer's start code, only for moving a booking to ACTIVE. */
  otp?: string;
}

/**
 * Change a booking's status (accept, start, complete, cancel). Afterwards every list that shows bookings is
 * refreshed, success or not: on a failure the booking may have moved on (the other side cancelled it), and
 * the lists should show where it really is.
 */
export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, status, otp }: UpdateBookingStatusVars) =>
      bookingService.updateBookingStatus(bookingId, status, otp),
    // A status change is not safe to repeat blindly (the first try may have landed).
    retry: false,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["customer-bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["provider-bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["provider-dashboard"] }),
      ]),
  });
};
