import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { ChannelType } from "@/app/(auth)/channels/api/get-all-channels";


interface Response {
    data: Array<TagCategory>;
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

export interface TagCategory {
    id: number,
    name: string,
    value?: string,
    description?: string,
    status: "ACTIVE" | "INACTIVE",
    createdAt: Date,
    updatedAt?: Date
    tags?: Tag[],
    channels: ChannelType[]
}

export interface Tag {
    id: number,
    name: string,
    value?: string,
    status: "ACTIVE" | "INACTIVE",
    createdAt: Date,
    updatedAt?: Date,
    category?: TagCategory

}


export const useGetAllTagCategoriesApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLTAGCATEGORIES, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.TAG_CATEGORY.TAG_CATEGORY}`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

