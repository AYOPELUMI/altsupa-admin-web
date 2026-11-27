

import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { RepaymnetSchedule } from "./get-all-repayment-schedules";


interface Response {
    data: Array<RepaymnetSchedule>;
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
    sortBy?: string,
    sortDescending?: boolean,
    search?: string,
    // filters: Record<string, string>
    [key: string]: string | number | boolean | undefined;
}


export const useGetPendingRepaymentSchedulesApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.PENDING_REPAYMENTS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.REPAYMENT_SCHEDULE.SCHEDULE}/pending-approval`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

