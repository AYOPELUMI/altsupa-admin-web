import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { useAxios } from "@/hooks/useAxios";

export interface StatementAnalysis {
    statementProcessingRequestId: number;
    userId: number;
    statementKey: string;
    periculumStatementKey: string | null;
    provider: string;
    processingStatus: string;
    submittedAt: string;
    completedAt: string | null;
    updatedAt: string;
    analysis: Record<string, unknown>;
}

interface Response {
    success: boolean;
    message: string;
    statusCode: number;
    data: StatementAnalysis;
}

export const useGetStatementAnalysisApi = (
    requestId: number | null,
    options?: Omit<UseQueryOptions<StatementAnalysis, Error>, "queryKey" | "queryFn">
): UseQueryResult<StatementAnalysis, Error> => {
    const axiosInstance = useAxios();

    return useQuery<StatementAnalysis, Error>({
        queryKey: [QUERY_KEYS.CREDIT_CHECK, "statement-analysis", requestId],
        queryFn: async () => {
            if (requestId === null) {
                throw new Error("Statement processing request ID is required");
            }

            const response = await axiosInstance.get<Response>(
                API_KEYS.CREDIT_CHECK.STATEMENT_ANALYSIS(requestId),
                { skipErrorToast: true }
            );
            return response.data.data;
        },
        enabled: requestId !== null,
        retry: false,
        ...options,
    });
};
