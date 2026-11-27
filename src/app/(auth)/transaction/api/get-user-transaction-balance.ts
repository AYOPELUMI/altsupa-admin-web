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
  data: 0;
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
  [key: string]: string | number | undefined;
}



export const useGetUserTransactionBalanceApi = (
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
        `${apiUrl}/user/${payload.userId}/balance`
      );
      return response.data.data;
    },
    ...options,
  });
};
