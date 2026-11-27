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

interface Response {
  data: Array<TransactionInterface>;
  pagination: {
    page: number;
    pageSize: number;
    paginate: boolean;
    totalCount: number;
    totalPages: number;
  };
}

export interface Payload {
  search?: string;
  sortBy?: string;
  sortDescending?: boolean;
  page?: number;
  pageSize?: number;

  [key: string]: string | number | boolean | null | undefined;
}

export const useGetAllTransactionApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios(); //

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.ALLTRANSACTIONS, payload],
    queryFn: async () => {
      const apiUrl = buildUrlQueryParams(
        API_KEYS.TRANSACTION.TRANSACTION,
        payload
      );
      const response = await axiosInstance.get(apiUrl);
      return response.data.data;
    },
    ...options,
  });
};
