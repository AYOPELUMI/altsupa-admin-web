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
    data: Array<AppSetting>;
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

export interface AppSetting {
    id: number,
    key: string,
    value: string,
    type: string,
    description: string,
    createdAt: Date,
    updatedAt: Date
    jsonValue?: {
        Ranges?:
        {
            Category: string,
            Original: {
                Max: number,
                Min: number
            },
            ScaledAmount: number
        }[]
        ,
        Description: string
    },
}

export const useGetAllSettingsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLCATEGORIES, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(API_KEYS.APPSETTINGS.APPSETTINGS, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

