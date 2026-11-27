import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { CreditCheck } from "./gett-all-credit-checks";

interface Response {
    message: string;
    statusCode: number;
    success: boolean;
    data: Partial<CreditCheck>;
}

type Payload =
    | { creditCheckId: number; statementProcessingRequestId?: never }
    | { creditCheckId?: never; statementProcessingRequestId: number };

export const useExpireCreditCheckApi = (): UseMutationResult<Response, Error, Payload> => {
    const axiosInstance = useAxios();
    const queryClient = useQueryClient();

    return useMutation<Response, Error, Payload>({
        retry: false,
        mutationFn: async (payload) => {
            const apiUrl =
                payload.creditCheckId !== undefined
                    ? API_KEYS.CREDIT_CHECK.EXPIRE_CREDIT_CHECK(payload.creditCheckId)
                    : API_KEYS.CREDIT_CHECK.EXPIRE_STATEMENT_WORKFLOW(payload.statementProcessingRequestId);

            const response = await axiosInstance.post<Response>(apiUrl, undefined, {
                skipErrorToast: true,
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CREDIT_CHECKS] });
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CREDIT_CHECK] });
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER_CREDIT_CHECK] });
        },
    });
};
