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
    data: Array<Vendor>;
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

export interface Vendor {
    id: number;
    businessName: string;
    description: string;
    taxIdentificationNumber: string;
    businessRegistrationNumber: string;
    address: string;
    logo: string | null;
    cacDocumentUrl?: string;
    otherDocumentsUrls?: string[];
    type: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    name?: string;
    user: {
        userId: number;
        userName: string;
    };
}

export const useGetAllVendorsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLVENDORS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.VENDOR.VENDOR}/all`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};

