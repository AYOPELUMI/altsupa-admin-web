import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";
import type { CreditPolicyConfiguration, CreditPolicyPayload } from "./types";

interface Response {
  data: CreditPolicyConfiguration;
  message: string;
}

export const useCreateCreditPolicyApi = (): UseMutationResult<Response, Error, CreditPolicyPayload> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, CreditPolicyPayload>({
    retry: false,
    mutationFn: async (payload: CreditPolicyPayload) => {
      const response = await axiosInstance.post(API_KEYS.CREDIT_POLICY.CREDIT_POLICY, payload);
      return response.data;
    },
  });
};
