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
    accommodationTypes: {
        "key": "string",
        "value": "string"
    }[],
    maritalStatuses: {
        "key": "string",
        "value": "string"
    }[],
    relationshipTypes: {
        "key": "string",
        "value": "string"
    }[],
};




export const useGetKycOptionsApi = (

    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.kYC],
        queryFn: async () => {
            const apiUrl = API_KEYS.KYC.KYC;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

