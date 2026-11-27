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
    userId: string | number,
    id: string | number
};

export const useConfirmSelfRequestApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { userId, id, ...newPayload } = payload
            const res = await axiosInstance.patch(`${API_KEYS.SELF_REQUEST.CONFIRMREQUEST(userId, id)}`);
            return res.data;
        },
    });
};
