import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { buildUrlQueryParams } from "@/utils/url-func";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { UserProfile } from "@/store/auth";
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
type role = string;

export interface Payload {
    page?: number;
    pageSize?: number;
    [key: string]: string | number | boolean | undefined;
}


export const useGetRoleUsersApi = (
    payload: Payload,
    roleId: role,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ROLEUSER, payload, roleId],
        queryFn: async (): Promise<Response> => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.USER.ALLUSER}`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};