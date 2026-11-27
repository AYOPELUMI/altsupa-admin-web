import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { FilterParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";


interface Response {
    data: Array<WalletTransactionDto>;
    pagination: {
        page: number;
        pageSize: number;
        paginate: boolean;
        totalCount: number;
        totalPages: number;
    };
}

export interface WalletTransactionQuery {
    page?: number;
    pageSize?: number;
    search?: string;
    sortBy?: string;
    sortDescending?: boolean;
    channel?: string;
    status?: "PENDING" | "APPROVED" | "FAILED";
    type?: "CREDIT" | "DEBIT";
    duration?: "today" | "week" | "month" | "90days" | "year";
    startDate?: string;
    endDate?: string;
}

export interface WalletTransactionDto {
    id: number;
    walletId: number;
    reference: string;
    amount: number;
    type: "CREDIT" | "DEBIT";
    status: "PENDING" | "APPROVED" | "FAILED";
    channel?: string | null;
    narration?: string | null;
    failureReason?: string | null;
    approvedAt?: string | null;
    createdAt: string;
    updatedAt: string;
}

export const useGetWalletTransactionsApi = (
    payload: WalletTransactionQuery,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.WALLET_TRANSACTIONS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(API_KEYS.WALLET.WALLET_TRANSACTIONS, payload as FilterParams);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
