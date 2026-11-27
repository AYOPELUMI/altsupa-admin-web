import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { TransactionInterface } from "./reverse-transaction";

type Response = TransactionInterface;

export interface Payload {
  reference: string;
}

export const useGetTransactionsReferenceApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios(); //

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.TRANSACTIONREFERENCE, payload],
    queryFn: async () => {
      const apiUrl = API_KEYS.TRANSACTION.TRANSACTION;
      const response = await axiosInstance.get(
        `${apiUrl}/reference/${payload.reference}`
      );
      return response.data;
    },
    ...options,
  });
};
