import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { CreditCheck } from "./gett-all-credit-checks";

type Response = CreditCheck;
type Payload = string;

export const useGetACreditCheckApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.CREDIT_CHECK, payload],
        queryFn: async () => {
            if (payload.startsWith("statement-")) {
                const statementProcessingRequestId = Number(payload.replace("statement-", ""));

                if (Number.isNaN(statementProcessingRequestId)) {
                    throw new Error("Invalid statement workflow route.");
                }

                const apiUrl = API_KEYS.CREDIT_CHECK.STATEMENT_CREDIT_CHECK(statementProcessingRequestId);
                const response = await axiosInstance.get(apiUrl);
                return response.data.data;
            }

            const apiUrl = `${API_KEYS.CREDIT_CHECK.CREDIT_CHECKS}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
