import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { Product } from "./get-all-products";


type Response = Product;



export type Payload = string

export const useGetAProductApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 
    console.log({ payload })
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.PRODUCT, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.PRODUCT.PRODUCT}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        gcTime: 0,
        ...options,
    });
};

