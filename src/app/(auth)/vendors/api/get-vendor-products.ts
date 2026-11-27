import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { Product } from "../../products/api/get-all-products";

interface Response {
    data: Array<Product>;
    pagination: {
        currentPage: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
        hasPrevious: boolean;
        hasNext: boolean;
    };
}

export interface VendorProductsPayload {
    vendorId: number | string;
    page?: number;
    pageSize?: number;
    search?: string;
    [key: string]: string | number | boolean | undefined;
}

export const useGetVendorProductsApi = (
    payload: VendorProductsPayload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.VENDOR_PRODUCTS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.PRODUCT.PRODUCT}/all`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
