import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { userSchema } from "./schema";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { UserProfile } from "@/store/auth";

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

type payload = Partial<UserProfile>;

export const useCreateUserApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.post(API_KEYS.USER.CREATEUSER, payload);
            return res.data;
        },
    });
};
