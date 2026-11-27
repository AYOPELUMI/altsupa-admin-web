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
    channelName: string,
    requestedAmount: number,
    tenureMonths: number,
    purpose: string
};

export const useNonAltSelfRequestApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { userId, channelName, ...newPayload } = payload
            const res = await axiosInstance.post(`${API_KEYS.SELF_REQUEST.NONALTREQUEST(userId, channelName)}`, {
                ...newPayload,
                type: 'PERSONAL',
            });
            return res.data;
        },
    });
};
