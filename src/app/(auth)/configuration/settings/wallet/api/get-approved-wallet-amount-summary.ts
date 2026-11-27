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

export interface ApprovedWalletAmountSummaryQuery {
    channel: string;
    duration?: "today" | "week" | "month" | "90days" | "year";
    startDate?: string;
    endDate?: string;
}

export interface ApprovedWalletAmountSummaryDto {
    channel: string;
    duration?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    totalApprovedAmount: number;
}

export const useGetApprovedWalletAmountSummaryApi = (
    payload: ApprovedWalletAmountSummaryQuery | undefined,
    options?: Omit<UseQueryOptions<ApprovedWalletAmountSummaryDto, Error>, "queryKey" | "queryFn">
): UseQueryResult<ApprovedWalletAmountSummaryDto, Error> => {
    const axiosInstance = useAxios();

    return useQuery<ApprovedWalletAmountSummaryDto, Error>({
        queryKey: [QUERY_KEYS.APPROVED_WALLET_AMOUNT_SUMMARY, payload],
        enabled: !!payload?.channel,
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(
                API_KEYS.WALLET.APPROVED_AMOUNT_SUMMARY,
                payload as unknown as FilterParams
            );
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
