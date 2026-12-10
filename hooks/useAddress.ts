import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/http/errorMessage";
import { addressServices } from "@/services/address/addressServices";
import type { Address } from "@/services/address/addressInterface";

export const useGetAddress = () => {
  return useQuery({
    queryKey: ["address"],
    queryFn: () => addressServices.getAddress(),
  });
};

export const useAddAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Address>) => addressServices.addAddress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["address"] });
    },
  });
};

export const useDeleteAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => addressServices.deleteAddress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["address"] });
    },
    // e.g. the address is still used by a service: the backend says which, and every screen shows it.
    onError: (error) => {
      toast.error(errorMessage(error, "Could not delete the address. Please try again."));
    },
  });
};

export const useUpdateAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Address> }) =>
      addressServices.updateAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["address"] });
    },
  });
};
