import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";

interface Response {
  data: null;
  message: string;
}

export const useDeleteCreditPolicyApi = (): UseMutationResult<Response, Error, number> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, number>({
    retry: false,
    mutationFn: async (id: number) => {
      const response = await axiosInstance.delete(`${API_KEYS.CREDIT_POLICY.CREDIT_POLICY}/${id}`);
      return response.data;
    },
  });
};
