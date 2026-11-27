import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { Permission, Role } from "@/types/role";
import { useAxios } from "@/hooks/useAxios";


interface Response {
    data: Permission[];
}

export const useGetPermissionApi = (
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLPERMISSIONS],
        queryFn: async ({ queryKey }): Promise<Response> => {

            const apiUrl = `${API_KEYS.PERMISSION.ALL_PERMISSIONS}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data;
        },
        ...options,
    });
};
