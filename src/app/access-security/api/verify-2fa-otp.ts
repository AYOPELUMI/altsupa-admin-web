import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { UserProfile } from "@/store/auth";


interface Response {
    data: {
        accessToken: string;
        refreshToken: string;
        user: UserProfile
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
    email: string
    password: string,
    otp: string,
    rememberMe: boolean
};
;

export const useVerify2FaApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.post(`${API_KEYS.AUTH.VERIFY_2FA}`, payload);
            return res.data;
        },
    });
};

