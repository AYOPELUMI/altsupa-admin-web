
import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { ProductStatus } from "../../products/hook";
import { ChannelType } from "../../channels/api/get-all-channels";


type Response = {
    totalUsers: 0,
    totalSystemUsers: 0,
    totalAppUsers: 0,
    roleDistribution: [
        {
            roleId: 0,
            roleName: string,
            description: string,
            userCount: 0
        }
    ]
}



export const useGetDashboardStatssApi = (
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.DASHBOARD_STATS],
        queryFn: async () => {

            const apiUrl = `${API_KEYS.DASHBOARD.DASHBOARD_STATS}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        ...options,
    });
};


