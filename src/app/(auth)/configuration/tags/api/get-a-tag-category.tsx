import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { TagCategory } from "./get-all-tag-categories";

interface Response {
  data: TagCategory;

}

export type Payload = string;

export const useGetTagCategoryApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios(); //

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.TAG_CATEGORY, payload],
    queryFn: async () => {
      const apiUrl = `${API_KEYS.TAG_CATEGORY.TAG_CATEGORY}/${payload}`;
      const response = await axiosInstance.get(apiUrl);
      return response.data;
    },
    ...options,
  });
};
