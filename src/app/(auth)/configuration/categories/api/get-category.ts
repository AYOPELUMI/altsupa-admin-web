import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { Category } from "./get-all-categories";


type Response = Category;


export type Payload = string


export const useGetACategoryApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.CATEGORY, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.CATEGORY.CATEGORY}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

