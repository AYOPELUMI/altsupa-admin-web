import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { Product } from "./get-all-products";


type Response = {
    "totalProduct": 0,
    "apporvedProduct": 0,
    "rejectedProduct": 0,
    "draftProduct": 0,
    "activeProduct": 0,
    "inactiveProduct": 0
};



export type Payload = string

export const useGetProductStatsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 
    console.log({ payload })
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.PRODUCT_STATS, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.PRODUCT.PRODUCT_STATS}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        gcTime: 0,
        ...options,
    });
};

