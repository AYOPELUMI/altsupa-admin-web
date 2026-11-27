import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { Role } from "@/types/role";
import { useAxios } from "@/hooks/useAxios";


interface Response {
    data: Role;
}

export const useGetRoleByNameApi = (
    name: string,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ROLE_BY_NAME, name],
        queryFn: async (): Promise<Response> => {
            const response = await axiosInstance.get(API_KEYS.ROLE.ROLE_BY_NAME(name));
            return response.data;
        },
        enabled: !!name,
        ...options,
    });
};
