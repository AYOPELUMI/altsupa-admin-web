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
    data: Array<Category>;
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

export interface Category {
    "id": 0,
    categoryName: "string",
    name: "string",
    channelId: number,
    "slug": "string",
    "description": "string",
    "image": "string",
    "status": "ACTIVE" | "INACTIVE",
    "sortOrder": 0,
    "createdAt": "2025-10-20T11:59:31.409Z",
    "updatedAt": "2025-10-20T11:59:31.409Z"
}

export const useGetAllCategoriesApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLCATEGORIES, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(API_KEYS.CATEGORY.CATEGORIES, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

