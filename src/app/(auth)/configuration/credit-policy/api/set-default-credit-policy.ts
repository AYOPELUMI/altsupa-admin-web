import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";
import type { CreditPolicyConfiguration } from "./types";

interface Response {
  data: CreditPolicyConfiguration;
  message: string;
}

export const useSetDefaultCreditPolicyApi = (): UseMutationResult<Response, Error, number> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, number>({
    retry: false,
    mutationFn: async (id: number) => {
      const response = await axiosInstance.patch(`${API_KEYS.CREDIT_POLICY.CREDIT_POLICY}/${id}/set-default`);
      return response.data;
    },
  });
};
