import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { Vendor } from "./get-all-vendors";

interface Response {
  data: Vendor;

}

export type Payload = string;

export const useGetVendorApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios(); //

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.VENDOR, payload],
    queryFn: async () => {
      const apiUrl = `${API_KEYS.VENDOR.VENDOR}/${payload}`;
      const response = await axiosInstance.get(apiUrl);
      return response.data;
    },
    ...options,
  });
};
