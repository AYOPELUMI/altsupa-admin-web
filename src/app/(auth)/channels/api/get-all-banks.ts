import { useQuery, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

export interface Bank {
    id: number;
    code: string;
    name: string;
}

interface Response {
    message: string;
    statusCode: number;
    success: boolean;
    data: Bank[];
}

export const useGetAllBanksApi = (
    options?: Omit<UseQueryOptions<Bank[], Error>, "queryKey" | "queryFn">
): UseQueryResult<Bank[], Error> => {
    const axiosInstance = useAxios();

    return useQuery<Bank[], Error>({
        queryKey: [QUERY_KEYS.ALL_BANKS],
        queryFn: async () => {
            const response = await axiosInstance.get(API_KEYS.PAYMENT.ALL_BANKS);
            return response.data.data;
        },
        ...options,
    });
};
