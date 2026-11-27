import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { RepaymentData } from "../schema";

interface Response {
    data: RepaymentData;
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
    channelId: number,
    tenor: number,
    totalCost: number,
    contractType: string
};

export const useGetRepaymentDataApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.post(`${API_KEYS.LOAN_APPLICATION.REPAYMENT_DATA}/`, payload);
            return res.data;
        },
    });
};
