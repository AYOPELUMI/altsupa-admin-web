import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { LoanApplication } from "./get-all-loan-applications";


interface Response {
    data: Array<LoanApplication>;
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
    userId?: string | number
    [key: string]: string | number | boolean | undefined;
}



export const useGetUserLoanApplicationsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.USER_LOAN_APPLICATIONS, payload],
        queryFn: async () => {
            const { userId, ...newPayload } = payload
            const apiUrl = buildUrlQueryParams(`${API_KEYS.LOAN_APPLICATION.USER_LOAN_APPLICATION}/${userId}`, newPayload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        ...options,
    });
};
