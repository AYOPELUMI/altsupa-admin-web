import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";
import type { CreditPolicyConfiguration, CreditPolicyPayload } from "./types";

interface Response {
  data: CreditPolicyConfiguration;
  message: string;
}

interface UpdatePayload {
  id: number;
  payload: CreditPolicyPayload;
}

export const useUpdateCreditPolicyApi = (): UseMutationResult<Response, Error, UpdatePayload> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, UpdatePayload>({
    retry: false,
    mutationFn: async ({ id, payload }: UpdatePayload) => {
      const response = await axiosInstance.put(`${API_KEYS.CREDIT_POLICY.CREDIT_POLICY}/${id}`, payload);
      return response.data;
    },
  });
};
