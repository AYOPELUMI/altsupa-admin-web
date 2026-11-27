import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { UserProfile } from "@/store/auth";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";


interface Response {
    data: Array<UserProfile>;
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

export const useGetAllAppUsersApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLUSERS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(API_KEYS.APPUSER.ALLAPPUSER, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

