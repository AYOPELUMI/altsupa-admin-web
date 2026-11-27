import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { buildUrlQueryParams } from "@/utils/url-func";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { Role } from "@/types/role";


interface Response {
    data: Array<Role>;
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
export const useGetAllRolesApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // ✅ hook here

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLROLES, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(API_KEYS.ROLE.ROLE, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};