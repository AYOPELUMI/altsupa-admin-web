import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

interface Response {
    data: {

        paymentLink: string;
        payment: {
            paymentReference: string
        }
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

type payload = {
    id: string | number,
    reason: string
};
;

export const useRejectUserLoanAcceptanceApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { id, ...newPayload } = payload;
            const res = await axiosInstance.post(`${API_KEYS.LOAN_APPROVAL.LOAN_APPROVAL}/${id}/user/reject`, newPayload);
            return res.data;
        },
    });
};

