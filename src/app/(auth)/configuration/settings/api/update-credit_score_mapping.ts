import type { z } from "zod";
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

type payload = {
    ranges:
    {
        category: string,
        original: {
            min: number,
            max: number
        },
        scaledAmount: number
    }[],
    description?: string
};

export const useUpdateCreditScoreMappingApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {

            const res = await axiosInstance.put(`${API_KEYS.APPSETTINGS.APPSETTINGS}/credit-score-mapping`, payload);
            return res.data;
        },
    });
};
