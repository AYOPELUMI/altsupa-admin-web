import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { Referral } from "./get-all-referrals";

interface Response {
    data: Referral;

}

export type Payload = string;

export const useGetArepaymentScheduleApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); //

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.REFERRAL, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.REFERRAL.REFERRAL}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data;
        },
        ...options,
    });
};
