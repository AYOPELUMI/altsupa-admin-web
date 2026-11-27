import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";

type Response = TransactionAnayltics;

export interface Payload {
  userId?: number;
  StartDate?: string;
  EndDate?: string;
  Category?: string;

  [key: string]: string | number | boolean | null | undefined;
}

export interface TransactionAnayltics {
  totalCount: 0;
  totalAmount: 0;
  totalFees: 0;
  tottalNetAmount: 0;
  statusBreakdown: {
    PENDING: 0;
    FAILED: 0;
    PROCESSING: 0;
    COMPLETED: 0;
    REVERSED: 0;
  };

  typeBreakDown: {
    INTERNAL: 0;
    EXTERNAL: 0;
    DEPOSIT: 0;
    PAYOUT: 0;
    TRANSFER: 0;
    ELECTRICITY: 0;
    AIRTIME: 0;
    INTERNET: 0;
    TV: 0;
    RENT: 0;
  };
  categoryBreakdown: {
    INFLOW: 0;
    OUTFLOW: 0;
  };
}

export const useGetTransactionAnalyticsApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios(); //

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.TRANSACTONANALYTICS, payload],
    queryFn: async () => {
      const apiUrl = buildUrlQueryParams(
        API_KEYS.TRANSACTION.TRANSACTION,
        payload
      );
      const response = await axiosInstance.get(`${apiUrl}/analytics`);
      return response.data;
    },
    ...options,
  });
};
