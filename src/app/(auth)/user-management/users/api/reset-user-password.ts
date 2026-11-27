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

type payload = string;
;

export const useResetUserPasswordApi = (): UseMutationResult<Response, Error, string> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, string>({
        retry: false,
        mutationFn: async (userId: string) => {
            const res = await axiosInstance.patch(`${API_KEYS.USER.RESETPASSWORDADMIN}`, { userId: userId });
            return res.data;
        },
    });
};

