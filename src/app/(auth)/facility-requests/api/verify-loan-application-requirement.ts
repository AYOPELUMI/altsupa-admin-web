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
    [key: string]: string | number | object | boolean
}



type Payload = {
    paymentRefrence: string
}

export const useVerifyLoanApplicationRequirementApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.VERIFY_REQUIREMENT, payload],
        queryFn: async () => {
            const { paymentRefrence, ...newPayload } = payload
            const apiUrl = buildUrlQueryParams(`${API_KEYS.LOAN_APPLICATION.VERIFY_REQUIREMENT}/${paymentRefrence}/verify`, newPayload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        ...options,
    });
};
