import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import type { CreditPolicyConfiguration } from "./types";

interface Response {
  data: CreditPolicyConfiguration[];
}

export const useGetAllCreditPoliciesApi = (
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios();

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.CREDIT_POLICIES],
    queryFn: async () => {
      const response = await axiosInstance.get(API_KEYS.CREDIT_POLICY.CREDIT_POLICY);
      return { data: response.data.data ?? [] };
    },
    ...options,
  });
};
