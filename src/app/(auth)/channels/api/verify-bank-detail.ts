import { useMutation, UseMutationResult } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

export interface VerifyBankPayload {
    bankCode: string;
    bankNumber: string;
}

export interface VerifiedBankData {
    bank_code: string;
    account_number: string;
    account_name: string;
}

interface Response {
    message: string;
    statusCode: number;
    success: boolean;
    data: VerifiedBankData;
}

export const useVerifyBankDetailApi = (): UseMutationResult<Response, Error, VerifyBankPayload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, VerifyBankPayload>({
        retry: false,
        mutationFn: async (payload) => {
            const response = await axiosInstance.post(API_KEYS.PAYMENT.VERIFY_BANK, payload);
            return response.data;
        },
    });
};
