import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { useAxios } from "@/hooks/useAxios";

export interface AffordabilityAnalysis {
    id: number;
    userId: number;
    statementKey: string;
    dti: number;
    loanTenure: number;
    monthlyDisposableIncomeOrMonthlyAffordabilityAmount: number;
    affordabilityAmount: number;
    averageMonthlyLoanRepaymentAmount: number;
    provider: string;
    source: string;
    assessedAt: string;
    rawResponse: Record<string, unknown>;
}

interface Response {
    success: boolean;
    message: string;
    statusCode: number;
    data: AffordabilityAnalysis;
}

export const useGetAffordabilityAnalysisApi = (
    requestId: number | null,
    options?: Omit<UseQueryOptions<AffordabilityAnalysis, Error>, "queryKey" | "queryFn">
): UseQueryResult<AffordabilityAnalysis, Error> => {
    const axiosInstance = useAxios();

    return useQuery<AffordabilityAnalysis, Error>({
        queryKey: [QUERY_KEYS.CREDIT_CHECK, "affordability-analysis", requestId],
        queryFn: async () => {
            if (requestId === null) {
                throw new Error("Statement processing request ID is required");
            }

            const response = await axiosInstance.get<Response>(
                API_KEYS.CREDIT_CHECK.AFFORDABILITY_ANALYSIS_BY_REQUEST(requestId),
                { skipErrorToast: true }
            );
            return response.data.data;
        },
        enabled: requestId !== null,
        retry: false,
        ...options,
    });
};
