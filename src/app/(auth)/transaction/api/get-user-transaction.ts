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
  data: Array<Transaction>;
  error: {
    error: string;
    message?: string;
    success: boolean;
  };
  message: string;
  status: number;
  statusCode: number;
  statusText: string;
  pagination: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  };
}

export interface Payload {
  userId: number;
  PaymentId?: number;
  Type?: string;
  Category?: string;
  Status?: string;
  StartDate?: string;
  EndDate?: string;
  MinAmount?: number;
  MaxAmount?: number;
  Search?: string;
  SortBy?: string;
  SortDescending?: boolean;
  Filters?: string;
  Page?: number;
  PageSize?: number;
  Skip?: number;
  [key: string]: string | number | boolean | undefined; 
}

export interface Transaction {
  id: 0;
  description: "string";
  paymentId: 0;
  type: "INTERNAL";
  category: "INFLOW";
  currency: string;
  status: "PENDING";
  trxReference: string;
  amount: 0;
  fee: 0;
  netAmount: 0;
  failureReason: string;
  createdAt: "2025-11-19T11:16:43.807Z";
  updatedAt: "2025-11-19T11:16:43.807Z";
  completedAt: "2025-11-19T11:16:43.807Z";
  failedAt: "2025-11-19T11:16:43.807Z";
}

export const useGetUserTransactionApi = (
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
      const response = await axiosInstance.get(`${apiUrl}/user/${payload.userId}`);
      return response.data.data;
    },
    ...options,
  });
};
