import { TransactionInterface } from "./reverse-transaction";

import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

type Response = TransactionInterface;

export type Payload = number | string;

export const useGetATransactionApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios();

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.TRANSACTION, payload],
    queryFn: async () => {
      const apiUrl = `${API_KEYS.TRANSACTION.TRANSACTION}/${payload}`;
      const response = await axiosInstance.get(apiUrl);
      return response.data;
    },
    ...options,
  });
};
