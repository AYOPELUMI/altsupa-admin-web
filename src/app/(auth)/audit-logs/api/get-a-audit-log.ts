import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { AuditLog } from "./get-all-audit-logs";

type Response = AuditLog;

type Payload = string;


export const useGetAuditLogApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.AUDIT_LOG, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.AUDIT_LOGS.AUDIT_LOGS}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        ...options,
    });
};
