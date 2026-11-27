import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

interface Response {
    data: {
        [key: string]: string | number | boolean;
    };
    error: {
        error: string;
        message?: string;
        success: boolean;
    };
    message: string;
    status: number;
    statusCode: number;
    statusText: string;
}

export type AddRepaymentAccountPayload = {
    id: string | number;
    accountNumber: string;
};

export const useAddRepaymentAccountApi = (): UseMutationResult<
    Response,
    Error,
    AddRepaymentAccountPayload
> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, AddRepaymentAccountPayload>({
        retry: false,
        mutationFn: async ({ id, accountNumber }) => {
            const response = await axiosInstance.post(
                API_KEYS.LOAN_APPLICATION.REPAYMENT_ACCOUNT_ADMIN(id),
                { accountNumber },
            );

            return response.data;
        },
    });
};
