import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";

interface Response {
  data: {
    Transaction: Transaction;
  };
  error: {
    error: string;
    message?: string;
    success: boolean;
  };
  message: string;
  status: number;
  statusCode: number;
  statusText: string;
}

export interface Payload {
  userId: number;
  startDate?: string;
  endDate?: string;
  [key: string]: string | number | undefined;
}

export interface Transaction {
  totalTransactions: 0;
  totalInflow: 0;
  totalOutflow: 0;
  netBalance: 0;
  startDate: "2025-11-19T13:37:47.463Z";
  endDate: "2025-11-19T13:37:47.463Z";
}

export const useGetUserTransactionSummaryApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios(); //

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.TRANSACTION, payload],
    queryFn: async () => {
      const apiUrl = buildUrlQueryParams(
        API_KEYS.TRANSACTION.TRANSACTION,
        payload
      );
      const response = await axiosInstance.get(
        `${apiUrl}/user/${payload.userId}/summary`
      );
      return response.data;
    },
    ...options,
  });
};
