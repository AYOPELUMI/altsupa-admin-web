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

type payload = { userId: string | number };

export const initiateCreditCheckApi = (): UseMutationResult<Response, Error, void, unknown> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error>({
        retry: false,
        mutationFn: async () => {
            const res = await axiosInstance.post(`${API_KEYS.CREDIT_CHECK.CORE_BANKING_INITIATE}`, {});
            return res.data;
        },
    });
};
