

import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";


interface Response {
    data: Array<Referral>;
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

export interface Referral {
    id: number,
    referrer: {
        id: number,
        firstName: string,
        lastName: string,
        email: string
    },
    referredUser: {
        id: number,
        firstName: string,
        lastName: string,
        email: string
    },
    referralCode: string,
    completedAt: Date,
    status: string,
    createdAt: Date,
    updatedAt: Date
}
export const useGetAllReferralsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); //

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALL_REFERRALS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.REFERRAL.REFERRAL}`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

