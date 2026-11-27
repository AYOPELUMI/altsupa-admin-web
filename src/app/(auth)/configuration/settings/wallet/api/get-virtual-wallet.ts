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


type Response = {
    data: {
        "id": 0,
        "balance": 0,
        "currency": "string",
        "isActive": true,
        "createdAt": "2026-03-15T21:52:09.996Z",
        "updatedAt": "2026-03-15T21:52:09.996Z"
    }
};



export const useGetVirtualWalletApi = (
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.VIRTUAL_WALLET],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.WALLET.VIRTUAL_WALLET}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data;
        },
        staleTime: 0,
        ...options,
    });
};

