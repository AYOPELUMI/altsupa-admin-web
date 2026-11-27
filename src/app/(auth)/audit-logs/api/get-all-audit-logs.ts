import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { ProductStatus } from "../../products/hook";
import { ChannelType } from "../../channels/api/get-all-channels";


interface Response {
    data: Array<AuditLog>;
    pagination: {
        page: number;
        pageSize: number;
        paginate: boolean;
        totalCount: number;
        totalPages: number;
    };
}

export interface Payload {
    page?: number;
    pageSize?: number;
    [key: string]: string | number | boolean | undefined;
}

export interface AuditLog {
    id: 0,
    action: string,
    userId: number,
    details: {
        Path: string,
        Method: string,
        IpAddress: string,
        Timestamp: Date,
        UserAgent: string,
        StatusCode: number,
        QueryString: string,
        HasException: boolean,
        ExceptionMessage: string
    },
    createdAt: Date
}

export const useGetAllAuditLogsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALL_AUDIT_LOGS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.AUDIT_LOGS.AUDIT_LOGS}`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        gcTime: 0,
        ...options,
    });
};
