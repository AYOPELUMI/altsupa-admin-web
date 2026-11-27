import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { CreditCheck } from "./credit-check-types";

export type { CreditCheck } from "./credit-check-types";


interface Response {
    data: Array<CreditCheck>;
    pagination: {
        currentPage: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
        hasPrevious: boolean;
        hasNext: boolean;
    };
}

export interface Payload {
    page?: number;
    pageSize?: number;
    userId?: string | number
    [key: string]: string | number | boolean | undefined;
}

export const useGetAllCreditChecksApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.CREDIT_CHECKS, payload],
        queryFn: async () => {
            const { userId, ...newPayload } = payload
            const apiUrl = buildUrlQueryParams(`${API_KEYS.CREDIT_CHECK.CREDIT_CHECKS}`, newPayload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
