import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { Product } from "@/app/(auth)/products/api/get-all-products";

export interface CartResponse {
    userId: number;
    channels: Array<{
        channelId: number;
        channelName: string;
        channelImage: string;
        configuration: {
            defaultMarkupRate: number;
            minimumTenorMonths: number;
            maximumTenorMonths: number;
            maximumLoanAmount: number;
            minimumLoanAmount: number;
            metadata: {
                additionalProp1: string;
                additionalProp2: string;
                additionalProp3: string;
            };
        };
        products: Product[];
        quantity: number;
        subTotal: number;
    }>;
    totalQuantity: number;
    totalPrice: number;
    createdAt: string;
    updatedAt: string;
}

export const useGetUserCartApi = (
    userId: string, // More descriptive parameter name
    options?: Omit<UseQueryOptions<CartResponse, Error>, "queryKey" | "queryFn">
): UseQueryResult<CartResponse, Error> => {
    const axiosInstance = useAxios();

    return useQuery<CartResponse, Error>({
        queryKey: [QUERY_KEYS.USER_CART, userId], // Use cart-specific key
        queryFn: async () => {
            const apiUrl = API_KEYS.SELF_REQUEST.GETUSERCART(userId);
            const response = await axiosInstance.get(apiUrl, {
                skipErrorToast: true
            });
            return response.data.data;
        },
        enabled: Boolean(userId), // Only run query if userId exists
        retry: false,
        ...options,
    });
};