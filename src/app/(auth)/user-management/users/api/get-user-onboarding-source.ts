import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";


type Response = Array<string>;





export const useGetUsersOnboardingSourceApi = (

    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ONBOARDING_SOURCE],
        queryFn: async (): Promise<Response> => {
            const apiUrl = `${API_KEYS.USER.ONBOARDING_SOURCE}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};