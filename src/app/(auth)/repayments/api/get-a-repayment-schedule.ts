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
    data: RepaymnetSchedule;

}

export type Payload = string;

export const useGetArepaymentScheduleApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); //

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.A_REPAYMENT_SCHEDULE, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.REPAYMENT_SCHEDULE.SCHEDULE}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data;
        },
        ...options,
    });
};
