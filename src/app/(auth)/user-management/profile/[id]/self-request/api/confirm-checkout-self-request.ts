import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { LoanApplication } from "@/app/(auth)/facility-requests/api/get-all-loan-applications";

interface Response {
    data: LoanApplication;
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

type payload = {
    userId: string | number
    loanApplicationIds: number[]
};

export const useConfirmCheckoutSelfRequestApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { userId } = payload
            const res = await axiosInstance.post(`${API_KEYS.SELF_REQUEST.CARTCONFIRMREQUEST(userId)}`, { loanApplicationIds: payload.loanApplicationIds });
            return res.data;
        },
    });
};
