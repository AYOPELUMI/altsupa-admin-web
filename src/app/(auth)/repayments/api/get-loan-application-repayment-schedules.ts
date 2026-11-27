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

export interface ScheduleGroup {
    id: number;
    amount: number;
    type: 'AUTO' | 'MANUAL';
    manualSchedule?: Record<string, number>;
    rules?: {
        wkst?: string;
        until?: string;
        byhour?: number;
        bymonth?: number[];
        dtstart?: string;
        byminute?: number;
        bysecond?: number;
        bysetpos?: number[];
        byweekno?: number[];
        interval?: number;
        byweekday?: string[];
        byyearday?: number[];
        frequency?: string;
        bymonthday?: number[];
    };
    loanApplicationId: number;
    isArchived: boolean;
    archivedAt?: string;
    createdAt: string;
    updatedAt: string;
    repaymentSchedules: RepaymnetSchedule[];
    isOriginal: boolean;
}

interface Response {
    scheduleGroups: ScheduleGroup[];
    totalScheduleGroups: number;
    totalRepaymentSchedules: number;
}


export interface Payload {
    page?: number;
    id: string | number,
    pageSize?: number;
    [key: string]: string | number | boolean | undefined;
}


export const useGetLoanApplicationAllRepaymentSchedulesApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 
    const { id, ...newPayload } = payload;
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.LOAN_REPAYMENT_SCHEDULE, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.REPAYMENT_SCHEDULE.LOAN_REPAYENT_SCHEDULE}/${id}`, newPayload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

