import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { LoanApplication } from "./get-all-loan-applications";

type Response = LoanApplication;

type Payload = string;


export const useGetALoanApplicationApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.LOAN_APPLICATIONS, payload],
        queryFn: async () => {
            const apiUrl = `${API_KEYS.LOAN_APPLICATION.LOAN_APPLICATION}/${payload}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        ...options,
    });
};
